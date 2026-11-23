"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname,"../teams-layout.js"),"utf8");

function target(extra = {}) {
  const events = new Map();
  return Object.assign({events,
    addEventListener(name,listener) { if (!events.has(name)) events.set(name,new Set()); events.get(name).add(listener); },
    removeEventListener(name,listener) { events.get(name)?.delete(listener); },
    emit(name,event = {}) { for (const listener of [...(events.get(name) ?? [])]) listener(event); }
  },extra);
}
function element(extra = {}) {
  const properties = new Map(), attributes = new Map();
  return Object.assign({properties,attributes,
    style:{setProperty:(key,value) => properties.set(key,value)},
    setAttribute:(key,value) => attributes.set(key,value)
  },extra);
}
function layout({embedded = true,viewport = true} = {}) {
  const state = {height:18000,frameTop:50,expanded:false};
  const frames = new Map(), observers = [];
  let nextFrame = 1;
  const visible = target({height:844,offsetTop:0});
  const parent = target({innerHeight:844,...(viewport ? {visualViewport:visible} : {})});
  const frame = element({tagName:"IFRAME",isConnected:true,
    classList:{contains:() => state.expanded},
    getBoundingClientRect:() => ({top:state.expanded ? 0 : state.frameTop,
      height:state.expanded ? parent.innerHeight : Number.parseFloat(frame.properties.get("--team-content-height") ?? "600")})
  });
  const host = element({id:"teams-panel",getBoundingClientRect:() => ({height:Number.parseFloat(frame.properties.get("--team-content-height") ?? "600")+50})});
  frame.parentElement = host;
  const html = element(), body = {getBoundingClientRect:() => ({height:state.height})};
  const window = target({parent,frameElement:embedded ? frame : null});
  class Observer {
    constructor(callback) { this.callback = callback; this.observing = []; observers.push(this); }
    observe(node) { this.observing.push(node); }
    disconnect() { this.observing = []; }
    fire() { this.callback(); }
  }
  vm.runInNewContext(source,{window,document:{documentElement:html,body},
    ResizeObserver:Observer,MutationObserver:Observer,
    requestAnimationFrame:callback => { const id = nextFrame++; frames.set(id,callback); return id; },
    cancelAnimationFrame:id => frames.delete(id),
    localStorage:new Proxy({}, {get() { throw new Error("Layout must not access saved student data"); }})
  });
  function flush() {
    let count = 0;
    while (frames.size) {
      assert.ok(++count < 10,"Frame sizing must settle without a resize loop");
      const callbacks = [...frames.values()]; frames.clear(); callbacks.forEach(callback => callback());
    }
  }
  return {state,frame,host,html,parent,visible,window,observers,frames,flush};
}

test("the embedded page grows and shrinks with a long fixture, rather than keeping a viewport-sized scroller",() => {
  const a = layout(); a.flush();
  assert.equal(a.frame.properties.get("--team-content-height"),"18000px");
  assert.equal(a.html.properties.get("--team-viewport-height"),"844px");
  assert.ok(a.host.attributes.has("data-auto-height"));
  assert.equal(a.host.properties.get("--team-host-content-height"),"18050px");
  a.state.height = 520; a.observers[0].fire(); a.flush();
  assert.equal(a.frame.properties.get("--team-content-height"),"520px");
  a.state.height = 24000.25; a.observers[0].fire(); a.flush();
  assert.equal(a.frame.properties.get("--team-content-height"),"24001px");
  assert.equal(a.html.properties.get("--team-viewport-height"),"844px");
});
test("phone scroll, rotation and keyboard changes keep dialogs inside the visible part of the frame",() => {
  const a = layout(); a.flush();
  a.state.frameTop = -12000; a.parent.emit("scroll"); a.flush();
  assert.equal(a.html.properties.get("--team-dialog-top"),"12422px");
  assert.equal(a.html.properties.get("--team-dialog-max-height"),"820px");
  a.visible.height = 300; a.visible.offsetTop = 80; a.visible.emit("resize"); a.flush();
  assert.equal(a.html.properties.get("--team-viewport-height"),"300px");
  assert.equal(a.html.properties.get("--team-dialog-top"),"12230px");
  assert.equal(a.html.properties.get("--team-dialog-max-height"),"276px");
  a.state.height = 9000; a.visible.height = 390; a.visible.offsetTop = 0; a.parent.innerHeight = 390;
  a.state.frameTop = -3000; a.parent.emit("resize"); a.observers[0].fire(); a.flush();
  assert.equal(a.frame.properties.get("--team-content-height"),"9000px");
  assert.equal(a.html.properties.get("--team-dialog-max-height"),"366px");
});
test("expanded presentation keeps its viewport size and preserves the host's page height",() => {
  const a = layout(); a.flush(); a.state.expanded = true; a.state.height = 600;
  a.observers[1].fire(); a.observers[0].fire(); a.flush();
  assert.equal(a.frame.properties.get("--team-content-height"),"18000px");
  assert.equal(a.host.properties.get("--team-host-content-height"),"18050px");
  a.state.expanded = false; a.state.height = 14000; a.observers[1].fire(); a.flush();
  assert.equal(a.frame.properties.get("--team-content-height"),"14000px");
});
test("repeated events coalesce, removal releases parent listeners, and cached pages can resume",() => {
  const a = layout(); a.flush();
  a.parent.emit("scroll"); a.parent.emit("resize"); a.window.emit("resize"); a.observers[1].fire();
  assert.equal(a.frames.size,1);
  a.window.emit("pagehide",{persisted:true}); a.flush();
  assert.equal(a.parent.events.get("scroll").size,1);
  a.window.emit("pagehide",{persisted:false});
  assert.equal(a.parent.events.get("scroll").size,0);
  assert.equal(a.parent.events.get("resize").size,0);
  assert.equal(a.visible.events.get("resize").size,0);
  assert.equal(a.frames.size,0);
  assert.ok(a.observers.every(observer => !observer.observing.length));
});
test("standalone pages work without the embedding helper and older viewports have a fallback",() => {
  const standalone = layout({embedded:false}); standalone.flush();
  assert.equal(standalone.observers.length,0);
  assert.equal(standalone.html.attributes.size,0);
  const old = layout({viewport:false}); old.flush();
  assert.equal(old.html.properties.get("--team-dialog-max-height"),"770px");
});

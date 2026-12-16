"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname,"..");
const plain = value => JSON.parse(JSON.stringify(value));
const ids = n => Array.from({length:n},(_,i) => i);
function load(context,file,name) {
  vm.runInContext(fs.readFileSync(path.join(root,file),"utf8")+"\nglobalThis."+name+"="+name+";",context);
  return context[name];
}
function engine(seed = 12345) {
  const math = Object.create(Math);
  math.random = () => ((seed = (Math.imul(seed,1664525)+1013904223) >>> 0)/2**32);
  return load(vm.createContext({Math:math}),"teams-fixtures.js","TeamFixtures");
}
const TF = engine();
function checkRounds(rounds,capacity,expected) {
  assert.equal(rounds.flat().length,expected);
  assert.equal(new Set(rounds.flat().map(game => game.key ?? game.id)).size,expected);
  const matchRound = new Map();
  rounds.forEach((round,index) => {
    assert.ok(round.length > 0,"Every round must contain a real game");
    assert.ok(round.length <= capacity);
    const occupied = new Set();
    for (const game of round) {
      for (const resource of new Set(game.resources)) {
        assert.ok(!occupied.has(resource),"concurrent resource: "+resource);
        occupied.add(resource);
      }
      for (const dep of game.dependsOn ?? []) assert.ok(matchRound.get(dep) < index);
      if (game.id !== undefined) matchRound.set(game.id,index);
    }
  });
}
function firstCoverage(rounds,n) {
  const seen = new Set();
  return rounds.findIndex(round => {
    round.forEach(game => game.teams.forEach(team => seen.add(team)));
    return seen.size === n;
  })+1;
}
test("19 teams / 3 courts: everyone starts within four rounds, without consecutive games",() => {
  const teams = ids(19),cards = [{title:"full",ids:teams,rounds:TF.league(teams)}];
  const rounds = TF.leagueOrder(cards,teams.map(() => []),3,teams.map(i => String(i%6+1)));
  checkRounds(rounds,3,171);
  assert.equal(firstCoverage(rounds,19),4);
  assert.equal(rounds.length,57);
});
test("six classes rotate for every capacity, including the three-court example",() => {
  const teams = ids(24),classes = teams.map(i => String(Math.floor(i/4)+1));
  const cards = ids(6).map(i => {
    const group = teams.slice(i*4,i*4+4);
    return {title:"class "+i,ids:group,rounds:TF.league(group)};
  });
  for (const capacity of [1,2,3,4,5,6]) {
    const rounds = TF.leagueOrder(cards,teams.map(() => []),capacity,classes);
    checkRounds(rounds,capacity,36);
    const opening = rounds.slice(0,Math.ceil(6/capacity));
    assert.equal(new Set(opening.flat().flatMap(game => game.classes)).size,6);
    assert.equal(firstCoverage(rounds,24),Math.ceil(12/capacity));
    if (capacity === 3) {
      const first = new Set(rounds[0].flatMap(game => game.classes));
      const second = new Set(rounds[1].flatMap(game => game.classes));
      assert.equal(first.size,3); assert.equal(second.size,3);
      assert.ok([...second].every(cls => !first.has(cls)));
    }
  }
});
test("all league modes preserve games, avoid concurrent conflicts and never insert an empty round",() => {
  for (const capacity of [1,2,3,5,Infinity]) for (const mode of ["full","partial","groups","split"]) {
    const teams = ids(18),classes = teams.map(i => String(i%6+1));
    const shared = teams.map(i => i === 0 || i === 5 ? ["1:1"] : i === 8 || i === 17 ? ["2:2"] : []);
    const card = (members,phase = 1,limit) => ({title:mode,ids:members,phase,rounds:TF.league(members,limit)});
    const cards = mode === "full" ? [card(teams)] : mode === "partial" ? [card(teams,1,2)] :
      mode === "groups" ? [card(teams.slice(0,7)),card(teams.slice(7))] :
      [card(teams,1),card(teams.slice(0,9),2),card(teams.slice(9),2)];
    const rounds = TF.leagueOrder(cards,shared,capacity,classes);
    checkRounds(rounds,capacity,cards.flatMap(c => c.rounds.flatMap(r => r.games)).length);
    if (mode === "split") {
      const firstSecond = rounds.findIndex(round => round.some(game => cards[game.cardIndex].phase === 2));
      assert.ok(rounds.slice(firstSecond).flat().every(game => cards[game.cardIndex].phase === 2));
    }
  }
});
test("full leagues cover everyone early across team counts, orders and capacities",() => {
  const random = engine(7654);
  for (let n = 2; n <= 30; n++) for (const capacity of [1,2,3,4,7]) {
    const teams = random.shuffle(ids(n)),cards = [{title:"full",ids:teams,rounds:TF.league(teams)}];
    const rounds = TF.leagueOrder(cards,ids(n).map(() => []),capacity,ids(n).map(i => String(i%6+1)));
    checkRounds(rounds,capacity,n*(n-1)/2);
    const minimum = n%2 ? Math.max(3,Math.ceil(n/(capacity*2))) : Math.ceil(n/(capacity*2));
    const first = firstCoverage(rounds,n);
    assert.ok(first >= Math.ceil(n/(capacity*2)) && first <= minimum,"first coverage for "+n+" / "+capacity+": "+first);
  }
});
test("both knockout modes respect dependencies and shared-player concurrency without empty rounds",() => {
  for (const n of [2,3,5,8,19,24]) for (const placement of [false,true]) for (const capacity of [1,3,Infinity]) {
    const bracket = TF.tournament(TF.shuffle(ids(n)),placement);
    const shared = ids(n).map(i => i === 0 || i === n-1 ? ["1:1"] : []);
    const rounds = TF.tournamentOrder(bracket,shared,capacity,ids(n).map(i => String(i%6+1)));
    checkRounds(rounds,capacity,bracket.matches.length);
  }
});
test("ten teams without a court limit use nine real rounds, rather than whole-group rest rounds",() => {
  const teams = ids(10);
  for (const capacity of [undefined,Infinity,5]) {
    const rounds = TF.leagueOrder([{title:"full",ids:teams,rounds:TF.league(teams)}],teams.map(() => []),capacity);
    checkRounds(rounds,capacity ?? Infinity,45);
    assert.equal(rounds.length,9);
    assert.ok(rounds.every(round => round.length === 5));
  }
});
test("available teams rotate with balanced gaps and shared students never play simultaneously",() => {
  for (const [n,capacity,largestGap] of [[19,3,4],[10,2,3]]) {
    const teams = ids(n),rounds = TF.leagueOrder([{title:"full",ids:teams,rounds:TF.league(teams)}],teams.map(() => []),capacity,teams.map(i => String(i%6+1)));
    const previous = new Map(),appearances = new Map();
    rounds.forEach((round,index) => round.forEach(game => game.teams.forEach(team => {
      if (previous.has(team)) {
        const gap = index-previous.get(team)-1;
        assert.ok(gap >= 1 && gap <= largestGap,"Uneven rest gap for team "+team+": "+gap);
      }
      previous.set(team,index); appearances.set(team,(appearances.get(team) ?? 0)+1);
    })));
    assert.ok([...appearances.values()].every(count => count === n-1));
  }
  const teams = ids(4),rounds = TF.leagueOrder([{title:"full",ids:teams,rounds:TF.league(teams)}],teams.map(() => ["1:1"]),3);
  checkRounds(rounds,3,6);
  assert.ok(rounds.every(round => round.length === 1));
});
function opening(order,family) {
  const games = family === "league" ? TF.league(order,1)[0].games :
    TF.tournament(order,false).stages[0].matches.map(({a,b}) => [a.team,b.team]);
  return games.map(pair => [...pair].sort((a,b) => a-b).join(":")).sort().join("|");
}
test("new draws change opening pairs; re-rendering a saved draw is deterministic",() => {
  for (const family of ["league","knockout"]) for (const n of [3,4,5,8,19,24]) {
    let last = ids(n);
    for (let run = 0; run < 20; run++) {
      const next = TF.freshOrder(ids(n),last,family);
      assert.notEqual(opening(next,family),opening(last,family));
      const draw = JSON.parse(JSON.stringify(next));
      assert.deepEqual(plain(TF.league(draw)),plain(TF.league(next)));
      last = next;
    }
  }
  assert.equal(TF.league(TF.freshOrder([0,1],[0,1]))[0].games.length,1);
});

// Minimal DOM/event model for exercising the real initialization, storage,
// reset, result-entry and workbook-import handlers without a browser dependency.
class Element {
  constructor(tag = "div",className = "",text = "") {
    this.tagName = tag; this.className = className; this.textContent = text;
    this.children = []; this.events = new Map(); this.attributes = {}; this.dataset = {};
    this.style = {setProperty(){}}; this.classList = {add(){},remove(){}};
    this.value = ""; this.validity = {valid:true}; this.scrollTop = 0; this.open = false;
  }
  append(...nodes) {
    for (const node of nodes) { node.remove?.(); node.parentElement = this; this.children.push(node); }
  }
  prepend(node) { node.remove?.(); node.parentElement = this; this.children.unshift(node); }
  after(node) { const list = this.parentElement.children; node.parentElement = this.parentElement; list.splice(list.indexOf(this)+1,0,node); }
  remove() { if (this.parentElement) this.parentElement.children = this.parentElement.children.filter(node => node !== this); }
  replaceChildren(...nodes) {
    this.children.forEach(node => { node.parentElement = undefined; }); this.children = []; this.append(...nodes);
    if (nodes[0]?.tagName === "option") this.value = String(nodes[0].value);
  }
  setAttribute(name,value) { this.attributes[name] = String(value); }
  getAttribute(name) { return this.attributes[name] ?? null; }
  addEventListener(name,handler) { if (!this.events.has(name)) this.events.set(name,[]); this.events.get(name).push(handler); }
  async emit(name) { for (const handler of this.events.get(name) ?? []) await handler({preventDefault(){}}); }
  click() { return this.emit("click"); }
  showModal() { this.open = true; }
  close() { this.open = false; }
  focus() {}
  add(option) { this.append(option); }
  get selectedOptions() { return this.children.filter(node => String(node.value) === this.value); }
  querySelectorAll(selector) {
    const matches = node => selector.startsWith(".") ? node.className.split(" ").includes(selector.slice(1)) : node.tagName === selector;
    return this.children.flatMap(node => [...(matches(node) ? [node] : []),...node.querySelectorAll(selector)]);
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0]; }
}
const storageKey = "pe-class.fixtures.v1";
function app(storage = new Map(),seed = 31) {
  const elements = new Map(),events = new Map();
  const get = id => { if (!elements.has(id)) elements.set(id,new Element()); return elements.get(id); };
  new Element().append(get("fixture-schedule"));
  const defaults = {"fixture-family":"league","fixture-result-mode":"winner","fixture-score-format":"points",
    "fixture-set-limit":"3","partial-rounds":"2","fixture-group-count":"2","fixture-assignment":"random"};
  Object.entries(defaults).forEach(([id,value]) => { get(id).value = value; });
  const math = Object.create(Math);
  math.random = () => ((seed = (Math.imul(seed,1664525)+1013904223) >>> 0)/2**32);
  const window = {parent:{location:{hash:"#fixtures"},document:{getElementById:get}}};
  const context = vm.createContext({Math:math,Blob,TextEncoder,TextDecoder,window,
    document:{querySelector:() => new Element(),createElementNS:(_,tag) => new Element(tag)},
    addEventListener:(name,handler) => events.set(name,handler),
    localStorage:{getItem:key => storage.get(key) ?? null,setItem:(key,value) => storage.set(key,value),removeItem:key => storage.delete(key)},
    Option:class extends Element { constructor(label,value) { super("option","",label); this.value = value; } }});
  const fixtures = load(context,"teams-fixtures.js","TeamFixtures");
  load(context,"teams-fixtures-archive.js","FixtureArchive");
  load(context,"teams-bracket.js","TeamBracket");
  load(context,"teams-excel.js","TeamExcel");
  let downloaded;
  context.TeamExcel.download = blob => { downloaded = blob; };
  const view = load(context,"teams-fixtures-ui.js","FixtureView");
  const roster = ids(19).map(i => [{class:String(i%6+1),number:i+1,name:"학생"+(i+1),gender:"남"}]);
  const controller = view.init(get,(...args) => new Element(...args),() => [],() => ({teams:roster,individual:false,targetSize:1}),() => false,{});
  return {get,context,fixtures,storage,controller,state:() => JSON.parse(storage.get(storageKey)),
    downloaded:() => downloaded,restore:() => events.get("storage")({key:storageKey})};
}
test("reset clears persisted schedule/results; regeneration draws anew and survives reload",async () => {
  for (const family of ["league","knockout"]) {
    const a = app(); await a.get("import-teams").click();
    a.get("fixture-family").value = family; await a.get("fixture-family").emit("change");
    a.get("parallel-games").value = "3";
    await a.get("make-fixtures").click();
    const original = a.state(); assert.ok(original.schedule,a.get("fixture-status").textContent);
    assert.equal(a.get("fixture-options").open,false);
    const button = a.get("fixture-schedule").querySelector(".match-side");
    await button.click();
    assert.equal(a.state()[family === "league" ? "leaguePicks" : "picks"].length,1);
    await a.get("reset-fixtures").click(); await a.get("confirm-fixture-reset").click();
    assert.equal(a.state().schedule,null); assert.deepEqual(a.state().picks,[]); assert.deepEqual(a.state().leaguePicks,[]);
    assert.equal(a.get("fixture-options").open,true);
    assert.equal(a.get("fixture-schedule").querySelector(".match-side"),undefined);
    const reopened = app(a.storage);
    assert.equal(reopened.get("fixture-schedule").querySelector(".match-side"),undefined);
    reopened.get("fixture-family").value = family; await reopened.get("fixture-family").emit("change");
    reopened.get("parallel-games").value = "3"; await reopened.get("make-fixtures").click();
    const next = reopened.state();
    assert.notEqual(opening(next.schedule.drawOrder,family),opening(original.schedule.drawOrder,family));
    assert.deepEqual(next.picks,[]); assert.deepEqual(next.leaguePicks,[]);
    const again = app(reopened.storage);
    assert.equal(again.get("fixture-options").open,false);
    assert.deepEqual(again.state(),next);
    assert.equal(again.get("fixture-schedule").querySelectorAll(".match-side").length,
      reopened.get("fixture-schedule").querySelectorAll(".match-side").length);
  }
});
async function snapshotFromExcel(blob) {
  const buffer = Buffer.from(await blob.arrayBuffer());
  let offset = 0;
  while (buffer.readUInt32LE(offset) === 0x04034b50) {
    const size = buffer.readUInt32LE(offset+18),nameSize = buffer.readUInt16LE(offset+26),extra = buffer.readUInt16LE(offset+28);
    const name = buffer.subarray(offset+30,offset+30+nameSize).toString();
    const start = offset+30+nameSize+extra;
    if (name === "xl/worksheets/sheet4.xml") {
      const xml = buffer.subarray(start,start+size).toString();
      const texts = [...xml.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map(match => match[1]);
      const json = texts.slice(1).join("").replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&amp;/g,"&");
      return JSON.parse(json);
    }
    offset = start+size;
  }
  throw new Error("No saved snapshot sheet");
}
test("Excel retains the randomized draw, winners and set scores and imports without redrawing",async () => {
  for (const family of ["league","knockout"]) {
    const a = app(); await a.get("import-teams").click();
    a.get("fixture-family").value = family; await a.get("fixture-family").emit("change");
    a.get("parallel-games").value = "3"; await a.get("make-fixtures").click();
    const state = a.state();
    const result = {winner:0,scores:[[21,18],[18,21],[21,16]],setWins:[2,1]};
    if (family === "league") {
      const [left] = a.fixtures.league(state.schedule.sets[0].ids)[0].games[0];
      state.leaguePicks = [["0:0:0",{...result,winner:left}]];
    } else {
      const {id,a:left,b:right} = a.fixtures.tournament(state.schedule.drawOrder,false).matches[0];
      state.picks = [[id,{...result,winner:left.team,left:left.team,right:right.team}]];
    }
    a.storage.set(storageKey,JSON.stringify(state)); a.restore();
    await a.get("save-fixtures-excel").click();
    const restored = await snapshotFromExcel(a.downloaded());
    assert.deepEqual(restored,state);
    const b = app();
    // The unchanged XLSX parser is outside this UI regression test's DOM model.
    b.context.TeamExcel.readFixtureResults = async () => restored;
    b.get("fixtures-excel-file").files = [a.downloaded()]; await b.get("fixtures-excel-file").emit("change");
    assert.deepEqual(b.state(),state,b.get("fixture-status").textContent);
    const malformed = plain(restored); malformed.schedule.drawOrder[0] = malformed.schedule.drawOrder[1];
    b.context.TeamExcel.readFixtureResults = async () => malformed;
    await b.get("fixtures-excel-file").emit("change");
    assert.deepEqual(b.state(),state);
    assert.match(b.get("fixture-status").textContent,/복원할 수 없습니다/);
  }
});
test("ten-team results keep scores on reload, fold the controls and export without whole-group rest labels",async () => {
  const a = app(); await a.get("import-teams").click();
  const roster = a.state(); roster.teams = roster.teams.slice(0,10);
  a.storage.set(storageKey,JSON.stringify(roster)); a.restore();
  await a.get("make-fixtures").click();
  assert.equal(a.get("fixture-options").open,false);
  assert.equal(a.get("fixture-schedule").querySelector(".fixture-play-order").querySelector("ol").children.length,9);
  assert.equal(a.get("fixture-schedule").querySelector(".fixture-rest-note"),undefined);
  await a.get("fixture-schedule").querySelector(".match-side").click();
  const recorded = a.state().leaguePicks;
  a.restore(); assert.deepEqual(a.state().leaguePicks,recorded);
  assert.equal(a.get("fixture-options").open,false);
  assert.doesNotMatch(JSON.stringify(a.controller.exportSchedule()),/휴식 라운드|쉬는 라운드/);
  await a.get("save-fixtures-excel").click();
  const bytes = Buffer.from(await a.downloaded().arrayBuffer()).toString("utf8");
  assert.doesNotMatch(bytes,/휴식 라운드|쉬는 라운드/);
});
test("legacy schedules without a drawOrder still restore",async () => {
  const a = app(); await a.get("import-teams").click(); await a.get("make-fixtures").click();
  const legacy = a.state(); delete legacy.schedule.drawOrder; delete legacy.lastDrawOrder;
  a.storage.set(storageKey,JSON.stringify(legacy));
  const b = app(a.storage);
  assert.ok(b.get("fixture-schedule").querySelector(".match-side"));
  assert.doesNotMatch(b.get("fixture-status").textContent,/읽을 수 없습니다/);
});
test("real legacy workbook import preserves the old timetable through UI reload, score views and re-export",async () => {
  for (const family of ["league","knockout"]) {
    const a = app(); await a.get("import-teams").click();
    const trimmed = a.state(); trimmed.teams = trimmed.teams.slice(0,6);
    a.storage.set(storageKey,JSON.stringify(trimmed)); a.restore();
    a.get("fixture-family").value = family; await a.get("fixture-family").emit("change");
    a.get("parallel-games").value = "3"; await a.get("make-fixtures").click();
    await a.get("fixture-schedule").querySelector(".match-side").click();
    const saved = a.state(); delete saved.schedule.order;
    const rows = [["구분","라운드","팀 A","팀 B","승리 팀","세트 결과 (A:B)","점수 (A:B)","비고"]];
    const name = team => (team+1)+"팀";
    let finalRound = 1;
    if (family === "league") {
      for (const [card,set] of saved.schedule.sets.entries()) {
        a.fixtures.league(set.ids,set.limit).forEach((round,index) => {
          const number = index*2+1; finalRound = Math.max(finalRound,number);
          round.games.forEach(([left,right],game) => {
            const result = new Map(saved.leaguePicks).get([card,index,game].join(":"));
            rows.push([set.title,number,name(left),name(right),result ? name(result.winner) : "","","",""]);
          });
        });
      }
    } else {
      const bracket = a.fixtures.tournament(saved.schedule.drawOrder,false), {teamOf} = a.fixtures.resolve(bracket,new Map(saved.picks));
      const label = ref => teamOf(ref) === undefined ? ref.match+"경기 "+(ref.outcome === "winner" ? "승자" : "패자") : name(teamOf(ref));
      for (const stage of bracket.stages) {
        const number = stage.depth*2-1; finalRound = Math.max(finalRound,number);
        for (const game of stage.matches) rows.push([stage.first+"~"+stage.last+"위",number,label(game.a),label(game.b),"","","",game.id+"경기"]);
        for (const bye of stage.idle) rows.push([stage.first+"~"+stage.last+"위",stage.depth,label(bye),"","","","","부전승"]);
      }
    }
    for (let round = 2; round < finalRound; round += 2) rows.push(["경기 진행 순서",round,"","","","","","휴식 · 다음 경기 전 쉬는 라운드"]);
    const legacyFile = Object.assign(a.context.TeamExcel.fixtureResults(saved,rows),{name:"예전_대진표.xlsx"});
    const b = app(); b.context.DOMParser = require("./xml-dom.cjs");
    b.fixtures.leagueOrder = b.fixtures.tournamentOrder = () => { throw new Error("Import must not call the new scheduler"); };
    const expected = plain(b.context.FixtureArchive.fromWorksheet(saved,rows));
    b.get("fixtures-excel-file").files = [legacyFile]; await b.get("fixtures-excel-file").emit("change");
    assert.deepEqual(b.state()?.schedule?.order,expected,b.get("fixture-status").textContent);
    assert.deepEqual(b.state().picks,saved.picks); assert.deepEqual(b.state().leaguePicks,saved.leaguePicks);
    assert.deepEqual(b.get("fixture-schedule").querySelector(".fixture-play-order").querySelector("ol").children.map(item => item.value),expected.rounds.map(round => round.number));
    const archived = b.state();
    b.get("fixture-result-mode").value = "score"; await b.get("fixture-result-mode").emit("change");
    b.restore(); assert.deepEqual(b.state().schedule.order,expected);
    await b.get("save-fixtures-excel").click();
    const resaved = Object.assign(b.downloaded(),{name:"다시_저장.xlsx"});
    const restored = await b.context.TeamExcel.readFixtureResults(resaved);
    assert.deepEqual(plain(restored.schedule.order),expected);
    const incomplete = Object.assign(a.context.TeamExcel.fixtureResults(saved,rows.filter((_,index) => index !== 1)),{name:"누락.xlsx"});
    const before = b.state();
    b.get("fixtures-excel-file").files = [incomplete]; await b.get("fixtures-excel-file").emit("change");
    assert.deepEqual(b.state(),before);
    assert.match(b.get("fixture-status").textContent,/경기 순서를 복원할 수 없습니다/);
  }
});

test("new brackets pair every available entrant and keep byes apart",()=>{
  for(const n of [...ids(99).map(i=>i+2),127,257,999,1000]) for(const placement of [false,true]){
    const bracket=TF.tournament(ids(n),placement);
    const byes=new Set(), winners=new Map(), played=new Set();
    const team=ref=>ref.team ?? winners.get(ref.match)[ref.outcome];
    for(const stage of bracket.stages){
      const size=stage.last-stage.first+1;
      assert.equal(stage.matches.length,Math.floor(size/2));
      assert.equal(stage.idle.length,size%2);
      for(const ref of stage.idle){
        assert.ok(!byes.has(ref),"consecutive bye: "+n);
        byes.add(ref);
      }
      for(const {id,a,b} of stage.matches){
        const left=team(a),right=team(b);
        assert.notEqual(left,right);
        played.add(left);played.add(right);
        winners.set(id,{winner:left,loser:right});
      }
    }
    assert.equal(played.size,n);
    if(placement)assert.equal(new Set(bracket.ranks.map(team)).size,n);
    else assert.equal(bracket.matches.length,n-1);
  }
  assert.equal(TF.tournament(ids(10),false,"legacy").stages[0].idle.length,6);
  assert.equal(TF.tournament(ids(10),false).stages[0].matches.length,5);
});

"use strict";
// Fit the management page to its content; roster and fixture panes scroll separately.
(() => {
  const frame = window.frameElement;
  const host = frame?.parentElement;
  if (frame?.tagName !== "IFRAME" || host?.id !== "teams-panel") return;
  const root = window.parent, html = document.documentElement;
  const viewport = root.visualViewport;
  let queued = 0, lastHeight = 0, lastHostHeight = 0, lastViewportHeight = 0, lastViewport = "";
  html.setAttribute("data-team-embedded", "");

  function measure() {
    queued = 0;
    if (!frame.isConnected) return;
    // Use the real screen height, rather than the height of this long iframe.
    const viewportHeight = Math.max(1,Math.round(viewport?.height ?? root.innerHeight));
    if (viewportHeight !== lastViewportHeight) {
      html.style.setProperty("--team-viewport-height",viewportHeight+"px");
      lastViewportHeight = viewportHeight;
    }
    const height = Math.ceil(document.body.getBoundingClientRect().height);
    if (!frame.classList.contains("fixture-expanded") && height > 0 && height !== lastHeight) {
      frame.style.setProperty("--team-content-height", height+"px");
      host.setAttribute("data-auto-height", "");
      lastHeight = height;
    }
    if (!frame.classList.contains("fixture-expanded")) {
      const hostHeight = Math.ceil(host.getBoundingClientRect().height);
      if (hostHeight !== lastHostHeight) {
        host.style.setProperty("--team-host-content-height",hostHeight+"px");
        lastHostHeight = hostHeight;
      }
    }
    // A long iframe has its own tall viewport. Center dialogs in the portion
    // actually visible on the phone/PC, including when its keyboard is open.
    const rect = frame.getBoundingClientRect();
    const offset = viewport?.offsetTop ?? 0;
    const top = Math.max(0,offset-rect.top);
    const bottom = Math.min(rect.height,offset+(viewport?.height ?? root.innerHeight)-rect.top);
    const visible = Math.max(0,bottom-top);
    const middle = Math.round(top+visible/2), maximum = Math.max(1,Math.floor(visible-24));
    const current = middle+":"+maximum;
    if (current !== lastViewport) {
      html.style.setProperty("--team-dialog-top", middle+"px");
      html.style.setProperty("--team-dialog-max-height", maximum+"px");
      lastViewport = current;
    }
  }
  function queueMeasure() {
    if (!queued) queued = requestAnimationFrame(measure);
  }
  const sizes = new ResizeObserver(queueMeasure);
  sizes.observe(document.body);
  const changes = new MutationObserver(queueMeasure);
  changes.observe(document.body,{attributes:true,attributeFilter:["open"],subtree:true});
  changes.observe(frame,{attributes:true,attributeFilter:["class"]});
  root.addEventListener("resize",queueMeasure);
  root.addEventListener("scroll",queueMeasure,{passive:true});
  viewport?.addEventListener("resize",queueMeasure);
  viewport?.addEventListener("scroll",queueMeasure,{passive:true});
  window.addEventListener("resize",queueMeasure);
  document.fonts?.ready.then(queueMeasure);
  queueMeasure();

  window.addEventListener("pagehide",event => {
    if (event.persisted) return;
    cancelAnimationFrame(queued);
    sizes.disconnect(); changes.disconnect();
    root.removeEventListener("resize",queueMeasure);
    root.removeEventListener("scroll",queueMeasure);
    viewport?.removeEventListener("resize",queueMeasure);
    viewport?.removeEventListener("scroll",queueMeasure);
    window.removeEventListener("resize",queueMeasure);
  });
})();

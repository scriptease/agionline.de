// Runtime smoke test: executes the page script with a DOM shim,
// pumps ~8s of fake animation frames, and fires the observers.
// Catches the class of bug node --check cannot (TDZ, missing ids, NaN).
import { readFileSync } from "fs";

const html = readFileSync(new URL("./index.html", import.meta.url), "utf-8");
const src = html.slice(html.indexOf('"use strict"'), html.lastIndexOf("</script>"));

// ---- element stub ----
const texts = {};
function makeEl(id) {
  return {
    id,
    dataset: {},
    style: new Proxy({}, { set(o, k, v) { o[k] = v; return true; } }),
    classList: { add(){}, remove(){}, toggle(){}, contains(){ return false; } },
    set textContent(v) { if (id) texts[id] = String(v); },
    get textContent() { return texts[id] || ""; },
    set innerHTML(v) { if (id) texts[id] = String(v); },
    get innerHTML() { return texts[id] || ""; },
    addEventListener() {},
    querySelector() { return makeEl(); },
    offsetWidth: 600, offsetHeight: 1200,
    getContext() { return ctx2d; },
    width: 0, height: 0,
  };
}
const ctx2d = new Proxy({}, {
  get(o, k) {
    if (k === "canvas") return makeEl("wall");
    return typeof o[k] !== "undefined" ? o[k] : (...a) => {
      // record fillText calls so we can prove glyphs get drawn
      if (k === "fillText") drawnGlyphs++;
    };
  },
  set(o, k, v) { o[k] = v; return true; }
});
let drawnGlyphs = 0;

// ---- rAF pump ----
let rafQ = [];
let NOW = 1000;
const g = globalThis;
g.performance = { now: () => NOW };
g.requestAnimationFrame = cb => { rafQ.push(cb); return rafQ.length; };

const ioInstances = [];
g.IntersectionObserver = class {
  constructor(cb) { this.cb = cb; this.targets = []; ioInstances.push(this); }
  observe(t) { this.targets.push(t); }
  unobserve() {}
};
g.localStorage = { getItem: () => null, setItem: () => {} };
Object.defineProperty(g, "navigator", { value: { language: "de-DE" }, configurable: true });
g.window = g;
g.window.matchMedia = () => ({ matches: false });
g.window.addEventListener = () => {};
g.window.scrollY = 0;
g.window.innerWidth = 1280; g.window.innerHeight = 800;
g.window.devicePixelRatio = 2;
g.getComputedStyle = () => ({ getPropertyValue: () => "#4d9dff" });

const axisEls = Array.from({ length: 24 }, () => makeEl());
const fieldEls = ["quiet","tags","final","rest"].map(f => { const e = makeEl(); e.dataset.field = f; return e; });
const iEls = Array.from({ length: 10 }, () => { const e = makeEl(); e.dataset.i = "cue"; return e; });

g.document = {
  documentElement: { lang: "", dataset: {}, },
  hidden: false,
  querySelector: sel => makeEl(sel.replace(/^#/, "")),
  querySelectorAll: sel => {
    if (sel === "[data-axis]") return axisEls;
    if (sel === "[data-field]") return fieldEls;
    if (sel === "[data-i]") return iEls;
    return [makeEl(), makeEl()];
  },
  addEventListener() {},
};

// ---- execute the page script ----
let fatal = null;
try { new Function(src)(); } catch (e) { fatal = e; }
if (fatal) { console.log("FATAL at load:", fatal.stack.split("\n").slice(0,3).join("\n")); process.exit(1); }

// fire the IntersectionObservers as if everything scrolled into view
try {
  ioInstances.forEach(io =>
    io.cb(io.targets.map(t => ({ isIntersecting: true, target: t })))
  );
} catch (e) { console.log("FATAL in IO callback:", e.stack.split("\n").slice(0,3).join("\n")); process.exit(1); }

// pump 8 seconds of frames at 60fps (covers tag placement ~900ms and a revise at 5.2-10.4s)
const sBefore = texts["cS"];
try {
  for (let f = 0; f < 480; f++) {
    NOW += 16.667;
    const q = rafQ; rafQ = [];
    q.forEach(cb => cb(NOW));
  }
} catch (e) { console.log("FATAL in frame loop:", e.stack.split("\n").slice(0,3).join("\n")); process.exit(1); }

const out = {
  clockTicks: texts["cS"] !== sBefore,
  seconds: sBefore + " -> " + texts["cS"],
  revision: texts["revno"],
  arrival: texts["arrival"],
  glyphsDrawn: drawnGlyphs,
  language: g.document.documentElement.lang,
};
console.log(JSON.stringify(out, null, 2));
const ok = out.clockTicks && drawnGlyphs > 1000;
console.log(ok ? "PASS" : "FAIL");
process.exit(ok ? 0 : 1);

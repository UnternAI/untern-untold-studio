// A small browser driver with no packages: it talks to an installed Chrome, Edge or Chromium over a pipe.
// Pages of a local folder are answered straight from disk, so no port is opened.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".woff2": "font/woff2",
  ".glb": "model/gltf-binary",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
  ".pdf": "application/pdf",
  ".ico": "image/x-icon",
  ".wasm": "application/wasm",
  ".bin": "application/octet-stream",
};

export const SIZES = {
  375: { width: 375, height: 812, scale: 2, touch: true },
  430: { width: 430, height: 932, scale: 2, touch: true },
  1440: { width: 1440, height: 900, scale: 1, touch: false },
};

export function findBrowser() {
  const places = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/microsoft-edge",
    process.env.PROGRAMFILES && join(process.env.PROGRAMFILES, "Google/Chrome/Application/chrome.exe"),
    process.env["PROGRAMFILES(X86)"] && join(process.env["PROGRAMFILES(X86)"], "Microsoft/Edge/Application/msedge.exe"),
  ].filter(Boolean);
  const found = places.find((p) => existsSync(p));
  if (!found) throw new Error("No Chrome, Edge or Chromium found. Set CHROME_PATH to one.");
  return found;
}

// A page clock driven by hand: every requestAnimationFrame, performance.now and CSS animation moves only when tick() is called.
const HAND_CLOCK = `(() => {
  const raf = window.requestAnimationFrame.bind(window), real = performance.now.bind(performance);
  let queue = [], id = 0, manual = false, now = 0, pumping = false;
  const flush = (t) => { const q = queue; queue = []; for (const [, f] of q) { try { f(t); } catch (e) { reportError(e); } } };
  // Frames always wait in our own list. Until the clock is taken by hand, the browser's frames empty it.
  const pump = () => { if (pumping || manual) return; pumping = true; raf((t) => { pumping = false; if (manual) return; flush(t); if (queue.length) pump(); }); };
  performance.now = () => (manual ? now : real());
  window.requestAnimationFrame = (f) => { queue.push([++id, f]); pump(); return id; };
  window.cancelAnimationFrame = (i) => { queue = queue.filter((x) => x[0] !== i); };
  window.__hand = {
    take() { now = real(); manual = true; dispatchEvent(new Event("scroll")); },
    tick(ms) { now += ms; for (const a of document.getAnimations()) if (a.timeline === document.timeline && a.playState !== "finished") { a.pause(); a.currentTime = (a.currentTime ?? 0) + ms; } flush(now); },
    waiting: () => queue.length,
  };
})()`;

export class Browser {
  static async open({ extra = [] } = {}) {
    const b = new Browser();
    b.dir = mkdtempSync(join(tmpdir(), "untold-browser-"));
    const gpu = process.platform === "darwin" ? ["--use-angle=metal"] : ["--enable-unsafe-swiftshader"];
    b.proc = spawn(
      findBrowser(),
      [
        "--headless=new",
        "--remote-debugging-pipe",
        `--user-data-dir=${b.dir}`,
        "--no-first-run",
        "--no-default-browser-check",
        "--hide-scrollbars",
        "--mute-audio",
        "--disable-extensions",
        "--disable-background-networking",
        "--disable-sync",
        "--disable-backgrounding-occluded-windows",
        "--disable-renderer-backgrounding",
        "--force-color-profile=srgb",
        ...gpu,
        ...extra,
        "about:blank",
      ],
      { stdio: ["ignore", "ignore", "pipe", "pipe", "pipe"] },
    );
    b.next = 0;
    b.waiting = new Map();
    b.sessions = new Map();
    b.stderr = "";
    b.proc.stderr.on("data", (d) => {
      b.stderr = (b.stderr + d).slice(-4000);
    });
    b.gone = new Promise((done) =>
      b.proc.once("exit", (code, signal) => {
        const e = new Error(`The browser stopped (code ${code}, signal ${signal}). ${b.stderr.trim().split("\n").at(-1) ?? ""}`);
        for (const w of b.waiting.values()) w.reject(e);
        b.waiting.clear();
        b.closed = e;
        done();
      }),
    );
    b.proc.stdio[3].on("error", () => {});
    let rest = Buffer.alloc(0);
    b.proc.stdio[4].on("data", (d) => {
      rest = Buffer.concat([rest, d]);
      for (let i = rest.indexOf(0); i >= 0; i = rest.indexOf(0)) {
        b.receive(JSON.parse(rest.subarray(0, i).toString("utf8")));
        rest = rest.subarray(i + 1);
      }
    });
    await b.send("Browser.getVersion", {}, undefined, 30000);
    return b;
  }

  receive(m) {
    if (m.id) {
      const w = this.waiting.get(m.id);
      this.waiting.delete(m.id);
      if (w) m.error ? w.reject(new Error(`${w.method}: ${m.error.message}`)) : w.resolve(m.result);
    } else this.sessions.get(m.sessionId)?.event(m.method, m.params);
  }

  send(method, params = {}, sessionId, limit = 60000) {
    if (this.closed) return Promise.reject(this.closed);
    const id = ++this.next;
    return new Promise((ok, no) => {
      const timer = setTimeout(() => {
        this.waiting.delete(id);
        no(new Error(`${method} took longer than ${limit / 1000} s`));
      }, limit);
      const end = (f) => (v) => {
        clearTimeout(timer);
        f(v);
      };
      this.waiting.set(id, { method, resolve: end(ok), reject: end(no) });
      this.proc.stdio[3].write(`${JSON.stringify({ id, method, params, sessionId })}\0`);
    });
  }

  async page(options = {}) {
    const p = new Page(this);
    await p.start(options);
    return p;
  }

  async close() {
    await this.send("Browser.close").catch(() => {});
    const timer = setTimeout(() => this.proc.kill("SIGKILL"), 4000);
    await this.gone;
    clearTimeout(timer);
    for (const s of this.proc.stdio) s?.destroy(); // a helper process may still hold the other end
    this.proc.unref();
    // Helpers may write for a moment longer, so the folder is removed with patience and never fails the job.
    for (let i = 0; i < 12; i++) {
      try {
        rmSync(this.dir, { recursive: true, force: true });
        break;
      } catch {
        await wait(250);
      }
    }
  }
}

export class Page {
  constructor(browser) {
    this.browser = browser;
    this.errors = [];
    this.requests = new Map();
    this.listeners = [];
    this.busy = 0;
  }

  async start({ size = SIZES[1440], root, script = true, reduced = false, hand = true, dark = false } = {}) {
    const { targetId } = await this.browser.send("Target.createTarget", { url: "about:blank" });
    this.target = targetId;
    this.session = (await this.browser.send("Target.attachToTarget", { targetId, flatten: true })).sessionId;
    this.browser.sessions.set(this.session, this);
    this.size = size;
    this.scripts = script;
    await Promise.all([this.send("Page.enable"), this.send("Runtime.enable"), this.send("Network.enable"), this.send("Log.enable")]);
    await this.send("Emulation.setDeviceMetricsOverride", {
      width: size.width,
      height: size.height,
      deviceScaleFactor: size.scale,
      mobile: !!size.touch,
    });
    if (size.touch) await this.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    await this.send("Emulation.setEmulatedMedia", {
      features: [
        { name: "prefers-reduced-motion", value: reduced ? "reduce" : "no-preference" },
        { name: "prefers-color-scheme", value: dark ? "dark" : "light" },
      ],
    });
    if (!script) await this.send("Emulation.setScriptExecutionDisabled", { value: true });
    if (hand && script) await this.send("Page.addScriptToEvaluateOnNewDocument", { source: HAND_CLOCK });
    if (root) {
      this.root = resolve(root);
      await this.send("Fetch.enable", { patterns: [{ urlPattern: "http://localhost/*" }] });
    }
  }

  send(method, params, limit) {
    return this.browser.send(method, params, this.session, limit);
  }

  event(method, p) {
    if (method === "Fetch.requestPaused") return void this.answer(p).catch(() => {});
    if (method === "Runtime.exceptionThrown")
      this.errors.push(p.exceptionDetails.exception?.description?.split("\n").slice(0, 2).join(" ") ?? p.exceptionDetails.text);
    if (method === "Runtime.consoleAPICalled" && p.type === "error")
      this.errors.push(`console: ${p.args.map((a) => a.value ?? a.description ?? "").join(" ")}`);
    if (method === "Log.entryAdded" && p.entry.level === "error") this.errors.push(`${p.entry.text} ${p.entry.url ?? ""}`.trim());
    if (method === "Network.requestWillBeSent") {
      this.requests.set(p.requestId, { url: p.request.url, type: p.type, bytes: 0 });
      this.busy++;
    }
    if (method === "Network.dataReceived") {
      const r = this.requests.get(p.requestId);
      if (r) r.bytes += p.dataLength;
    }
    if (method === "Network.loadingFinished" || method === "Network.loadingFailed") {
      this.busy = Math.max(0, this.busy - 1);
      this.quiet = Date.now();
    }
    const heard = this.listeners.filter((l) => l.method === method);
    this.listeners = this.listeners.filter((l) => l.method !== method);
    for (const l of heard) l.done(p);
  }

  once(method, limit = 30000) {
    return new Promise((done, no) => {
      const timer = setTimeout(() => no(new Error(`${method} did not come within ${limit / 1000} s`)), limit);
      this.listeners.push({
        method,
        done: (p) => {
          clearTimeout(timer);
          done(p);
        },
      });
    });
  }

  async answer({ requestId, request }) {
    const path = decodeURIComponent(new URL(request.url).pathname);
    let file = resolve(this.root, `.${path}`);
    const inside = file === this.root || file.startsWith(this.root + sep);
    if (inside && existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
    if (path === "/favicon.ico" && !existsSync(file)) return this.send("Fetch.fulfillRequest", { requestId, responseCode: 204 });
    if (!inside || !existsSync(file)) return this.send("Fetch.fulfillRequest", { requestId, responseCode: 404 });
    return this.send("Fetch.fulfillRequest", {
      requestId,
      responseCode: 200,
      body: readFileSync(file).toString("base64"),
      responseHeaders: [
        { name: "content-type", value: TYPES[extname(file).toLowerCase()] ?? "application/octet-stream" },
        { name: "cache-control", value: "no-store" },
      ],
    });
  }

  async go(url, { settle = 600 } = {}) {
    const loaded = this.once("Page.loadEventFired", 45000);
    const r = await this.send("Page.navigate", { url });
    if (r.errorText) throw new Error(`${url}: ${r.errorText}`);
    await loaded;
    const until = Date.now() + 15000;
    this.quiet = Date.now();
    while (Date.now() < until && (this.busy > 0 || Date.now() - this.quiet < 250)) await wait(50);
    // A page that prepares its scenes behind still pictures says when it is done (kit/warm.mjs). It needs real frames for that,
    // and there are none left once the clock is ours.
    if (this.scripts) {
      const late = await this.run("Promise.race([window.__ready, new Promise((r) => setTimeout(r, 20000, 'late'))])");
      if (late === "late") this.errors.push("After 20 s the scenes were not ready (window.__ready): these are pictures of the still ones");
    }
    await wait(settle);
  }

  async run(f, ...args) {
    const r = await this.send("Runtime.evaluate", {
      expression: typeof f === "string" ? f : `(${f})(...${JSON.stringify(args)})`,
      awaitPromise: true,
      returnByValue: true,
      userGesture: true,
    });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  }

  async shot({ format = "png", quality, clip } = {}) {
    const r = await this.send("Page.captureScreenshot", {
      format,
      quality,
      clip,
      captureBeyondViewport: false,
      optimizeForSpeed: format === "png",
    });
    return Buffer.from(r.data, "base64");
  }

  hand() {
    return this.run(() => window.__hand?.take());
  }
  tick(ms, times = 1) {
    return this.run(
      (m, n) => {
        for (let i = 0; i < n; i++) window.__hand.tick(m);
      },
      ms,
      times,
    );
  }

  // Moves to a scroll position the way a reader does, in small steps, and lets followers settle on the hand clock.
  async scrollTo(y, { steps = 8, settle = 60 } = {}) {
    await this.run(
      (to, n, rest) => {
        const from = scrollY;
        for (let i = 1; i <= n; i++) {
          scrollTo({ top: from + ((to - from) * i) / n, behavior: "instant" });
          dispatchEvent(new Event("scroll"));
          window.__hand?.tick(16);
        }
        for (let i = 0; i < rest; i++) window.__hand?.tick(16);
      },
      y,
      steps,
      settle,
    );
    await wait(60);
  }

  async tap(x, y) {
    if (this.size.touch) {
      await this.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
      await wait(40);
      return this.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    }
    await this.send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
    await this.send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
    await wait(40);
    return this.send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
  }

  async close() {
    this.browser.sessions.delete(this.session);
    await this.browser.send("Target.closeTarget", { targetId: this.target }).catch(() => {});
  }
}

export const wait = (ms) => new Promise((done) => setTimeout(done, ms));

// Where a site lives: a folder on disk, or an address.
export function place(site) {
  if (/^https?:\/\//.test(site)) return { url: site };
  const root = resolve(site);
  if (!existsSync(join(root, "index.html"))) throw new Error(`${root} has no index.html`);
  return { url: "http://localhost/", root };
}

export function sizes(list = "375,430,1440") {
  return String(list)
    .split(",")
    .map((s) => {
      if (SIZES[s]) return { name: s, ...SIZES[s] };
      const [width, height] = s.split("x").map(Number);
      if (!width || !height) throw new Error(`Unknown size ${s}. Use 375, 430, 1440 or <width>x<height>.`);
      return { name: s, width, height, scale: width < 900 ? 2 : 1, touch: width < 900 };
    });
}

// Was this file started, or only read by another one? Also right when it was started through a link.
export const started = (url) => !!process.argv[1] && existsSync(process.argv[1]) && fileURLToPath(url) === realpathSync(process.argv[1]);

export function options(argv) {
  const flags = {};
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith("--")) {
      rest.push(argv[i]);
      continue;
    }
    const [k, v] = argv[i].slice(2).split(/=(.*)/s);
    flags[k] = v ?? (argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true);
  }
  return { flags, rest };
}

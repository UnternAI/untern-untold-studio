// The frame around a small game of 20 to 60 seconds. It knows nothing of what the game is about or how it looks.
//
//   const forge = game(element, rule, { draw(state, { is, paused, calm, still, seconds }) {}, words });
//
//   rule = {
//     start({ calm, chance }) → state     a plain object
//     step(state, hand, dt)               all rules, always 1/60 s, no clock, no page. Set state.over to end the game.
//     tell(state) → text                  what somebody who cannot see it needs to know now; also the result
//     holds: true                         when holding down means something
//     rests(state) → true                 when nothing moves until the next touch (games without a clock)
//   }
//   hand = { down, pressed, released, x, calm, chance }
//     thumb, mouse and keys as one thing. pressed and released are true for one step. x runs from -1 to 1 across the picture.
//     down gone without released: the finger went scrolling. Let go without a penalty.
//     calm: the player asked for "without hurry". The rule must ask for no speed and no precision then.
//     chance(): numbers from the seed. The only chance a rule may use.
//
// In the element:  <canvas data-part="picture">  <p data-part="said" role="status">  and, both hidden until this script runs,
//   <button data-part="press" hidden>  Start, then the one button of the game, then "go on" or "once more"
//   <button data-part="calm" hidden>   "without hurry", on or off at any time
//
// More options: seed (1); idle (20): seconds without a touch until it pauses; settle (0.8): seconds in which things come to rest
// after the end; calm (false); on(is, state): called when the state changes, for example to switch a sound.
//
// data-game on the element: waiting → started → playing (from the first touch on) → done → again → playing …
//   waiting: draw the scene complete, as somebody sees it who never plays. data-paused is there while it is paused.
//
// play(rule, inputs) plays without a page and without a hand: the same rule, the same steps, the same end.
//
// Own code. What it does was learned from three projects under MIT: github.com/sanghuynhxuan/webgl-game-skills (fixed steps, a door
// for tests), github.com/debuffjp/2d-web-game-skills (input per step, pausing), github.com/cbevss/gamedev-accessibility-skill (hold or toggle).
import { clamp, dice } from "./motion.mjs";

const DT = 1 / 60;
const STEPS = (seconds) => Math.round(seconds / DT);

// One game, from its start to its end, without a page. The page and play() both use it, so a test plays what a visitor plays.
function match(rule, { seed = 1, calm = false, again = false, idle = 20, settle = 0.8 } = {}) {
  const hand = { down: false, pressed: false, released: false, x: 0, calm, chance: dice(seed) };
  let way = 0; // an arrow key that is held
  let alone = 0; // steps since the last touch
  let left = STEPS(settle); // after the end things may come to rest
  const m = {
    is: again ? "again" : "started",
    paused: false,
    steps: 0,
    said: [],
    hand,
    state: rule.start({ calm, chance: hand.chance }),
    get sliding() {
      return way !== 0;
    },
    get finished() {
      return m.is === "done" && left <= 0;
    },
    feed(what, value) {
      if (m.is === "done") return;
      alone = 0;
      if (what === "off") {
        hand.down = hand.pressed = hand.released = false;
        way = 0;
        return;
      }
      if (what === "x") hand.x = clamp(value, -1, 1);
      else if (what === "way") way = value;
      else if (rule.holds && (hand.calm || what === "tap")) {
        // Holding is hard for some hands and impossible for a screen reader: press, and press again.
        if (what === "down") return;
        hand.down = !hand.down;
        hand[hand.down ? "pressed" : "released"] = true;
      } else {
        if (what !== "up" && !hand.down) hand.down = hand.pressed = true;
        if (what !== "down" && hand.down) {
          hand.down = false;
          hand.released = true; // a tap shorter than a step is pressed and released in the same one
        }
      }
      m.is = "playing";
    },
    pause() {
      if (m.is === "done") return;
      if (!(rule.holds && hand.calm)) m.feed("off"); // the finger is gone when they come back
      m.paused = true;
    },
    resume() {
      alone = 0;
      m.paused = false;
    },
    tick() {
      if (way) hand.x = clamp(hand.x + way * DT * 1.2, -1, 1);
      m.state = rule.step(m.state, hand, DT) ?? m.state;
      hand.pressed = hand.released = false;
      m.steps++;
      if (m.is === "done") left--;
      else if (m.state.over) {
        m.is = "done";
        hand.down = false;
        way = 0;
      } else if (++alone > STEPS(idle) && !rule.rests?.(m.state)) m.pause(); // nobody there
      const text = rule.tell?.(m.state) ?? "";
      if (text && text !== m.said.at(-1)) m.said.push(text);
    },
  };
  return m;
}

// inputs: [[seconds from the start, what, value], …] with what = "down", "up", "tap", "off" (went scrolling), "x" (-1 … 1), "way" (-1, 0, 1).
// Or a function that looks at the state in every step and answers with [what, value] or nothing: a player who can be made clumsy.
function through(m, inputs, seconds) {
  const list = Array.isArray(inputs) ? inputs.map(([t, ...rest]) => [STEPS(t), ...rest]).sort((a, b) => a[0] - b[0]) : null;
  const end = STEPS(seconds);
  let i = 0;
  while (m.steps < end && !m.finished && !m.paused) {
    if (list) while (i < list.length && list[i][0] <= m.steps) m.feed(...list[i++].slice(1));
    else {
      const move = inputs(m.state, m.steps * DT);
      if (move) m.feed(...move);
    }
    m.tick();
  }
  return m;
}

export function play(rule, inputs = [], { seconds = 90, ...options } = {}) {
  const { is, paused, steps, said, state } = through(match(rule, options), inputs, seconds);
  return { is, paused, seconds: steps * DT, said, state };
}

export function game(root, rule, { draw = () => {}, words = {}, on = () => {}, ...options } = {}) {
  const part = (name) => root.querySelector(`[data-part="${name}"]`);
  const [picture, press, quiet, said] = ["picture", "press", "calm", "said"].map(part);
  const label = { waiting: "Start", playing: "Press", paused: "Go on", done: "Once more", ...words };
  const less = matchMedia("(prefers-reduced-motion: reduce)");
  const leaving = new AbortController();
  const listen = (to, names, act) => {
    for (const name of names.split(" ")) to.addEventListener(name, act, { signal: leaving.signal });
  };
  let calm = options.calm ?? false;
  let m = match(rule, options);
  let open = false; // false: waiting
  let frame = 0;
  let last = 0;
  let spare = 0;
  let queue = [];
  let before = "";
  let finger = null; // the one pointer that plays
  let key = false;
  let played = -1e9; // when the last press that belonged to the game was let go
  let ended = -1e9;

  const live = () => open && !m.paused && m.is !== "done";

  function show() {
    const is = open ? m.is : "waiting";
    const text = label[m.paused ? "paused" : is] ?? label.playing;
    root.dataset.game = is;
    root.toggleAttribute("data-paused", m.paused);
    if (press.textContent !== text) press.textContent = text;
    quiet?.setAttribute("aria-pressed", String(calm));
    const now = open ? (m.said.at(-1) ?? "") : "";
    if (said && said.textContent !== now) said.textContent = now;
    draw(m.state, { is, paused: m.paused, calm, still: less.matches, seconds: m.steps * DT });
    if (is === before) return;
    before = is;
    on(is, m.state);
  }

  // Frames are asked for only between Start and the end. Waiting, paused, done and at rest cost nothing.
  function wake() {
    if (!frame && open && !m.paused && !m.finished) frame = requestAnimationFrame(turn);
  }
  function turn(time) {
    frame = 0;
    // After a long gap the game goes on slowly instead of jumping.
    spare += last ? Math.min((time - last) / 1000, 0.1) : DT;
    last = time;
    const count = Math.floor(spare / DT + 1e-6);
    spare -= count * DT;
    for (let k = count - 1; k >= 0 && !m.paused && !m.finished; k--) {
      // A press counts in the step in which it happened, not at the next picture: slow phones are not unfair.
      const at = time - (spare + k * DT) * 1000;
      while (queue.length && (queue[0].at <= at || k === 0)) {
        const { what, value } = queue.shift();
        m.feed(what, value);
      }
      const was = m.is;
      m.tick();
      if (m.is === "done" && was !== "done") {
        ended = performance.now();
        queue = [];
        while (less.matches && !m.finished) m.tick(); // the last picture at once
      }
    }
    show();
    if (rule.rests?.(m.state) && m.is !== "done" && !m.sliding && !queue.length) last = 0;
    else wake();
    if (!frame) last = spare = 0;
  }
  function put(what, value, at = performance.now()) {
    queue.push({ what, value, at });
    wake();
  }

  function go() {
    if (open && m.paused) m.resume();
    else {
      m = match(rule, { ...options, calm, again: open });
      open = true;
    }
    queue = [];
    last = spare = 0;
    press.focus({ preventScroll: true }); // some browsers do not do it by themselves, and the keys need it
    show();
    wake();
  }
  // The frame that was already asked for must not come: it would play on for one step.
  function halt() {
    cancelAnimationFrame(frame);
    frame = last = spare = 0;
    queue = [];
  }
  function pause() {
    if (!live()) return;
    m.pause();
    halt();
    finger = null;
    key = false;
    show();
  }
  function leave() {
    const had = root.contains(document.activeElement);
    m = match(rule, { ...options, calm });
    open = false;
    halt();
    if (had) press.focus({ preventScroll: true });
    show();
  }

  const aim = (e) => {
    const box = picture.getBoundingClientRect();
    put("x", ((e.clientX - box.left) / box.width) * 2 - 1, e.timeStamp);
  };
  for (const place of [picture, press]) {
    // A finger that moves up or down still scrolls the page, also in the middle of a game. Holding selects nothing.
    Object.assign(place.style, { touchAction: "pan-y", userSelect: "none", webkitUserSelect: "none", webkitTouchCallout: "none" });
    listen(place, "contextmenu", (e) => live() && e.preventDefault());
    listen(place, "pointerdown", (e) => {
      played = -1e9; // a new press: its click counts again
      if (!live() || e.button || finger !== null) return;
      finger = e.pointerId;
      try {
        place.setPointerCapture(finger); // so that we hear of its end, wherever it is let go
      } catch {} // a press made up by a test has no pointer
      if (place === picture) aim(e);
      put("down", 0, e.timeStamp);
    });
    listen(place, "pointerup pointercancel", (e) => {
      if (e.pointerId !== finger) return;
      finger = null;
      if (e.type === "pointerup") played = e.timeStamp; // no click follows a finger that went scrolling
      if (live()) put(e.type === "pointerup" ? "up" : "off", 0, e.timeStamp);
    });
  }
  listen(picture, "pointermove", (e) => live() && (finger === null || e.pointerId === finger) && aim(e));
  listen(picture, "click", () => open && m.paused && go());
  listen(press, "click", (e) => {
    if (e.timeStamp - played < 400) return; // the end of a press that was already played
    if (live())
      put("tap"); // no press before it: a screen reader, voice control, or a tool
    else if (m.is !== "done" || performance.now() - ended > 600) go(); // still drumming when it ended
  });
  if (quiet)
    listen(quiet, "click", () => {
      calm = !calm;
      if (!open) m = match(rule, { ...options, calm });
      m.hand.calm = calm;
      show();
    });

  // Keys count only while the focus is in the game. Up, down and Tab belong to the page.
  const button = (e) => (e.key === " " || e.key === "Enter") && (e.target === press || e.target === picture);
  const side = (e) => ({ ArrowLeft: -1, ArrowRight: 1 })[e.key];
  listen(root, "keydown", (e) => {
    if (e.key === "Escape" && open && m.is !== "done") return leave();
    if (!live() || !(button(e) || side(e))) return;
    e.preventDefault();
    if (e.repeat) return;
    if (side(e)) put("way", side(e), e.timeStamp);
    else {
      key = true;
      put("down", 0, e.timeStamp);
    }
  });
  listen(root, "keyup", (e) => {
    if (side(e) && live()) put("way", 0, e.timeStamp);
    if (!button(e) || !key) return;
    e.preventDefault();
    key = false;
    if (live()) put("up", 0, e.timeStamp);
  });

  // A key let go in another window is never heard of.
  const lost = () => {
    if ((key || finger !== null) && live()) put("off");
    key = false;
    finger = null;
  };
  listen(window, "blur", lost);
  listen(root, "focusout", (e) => !root.contains(e.relatedTarget) && key && lost());
  listen(document, "visibilitychange", () => document.hidden && pause());
  const watch = new IntersectionObserver((seen) => seen.at(-1).intersectionRatio < 0.5 && pause(), { threshold: [0, 0.25, 0.5] });
  watch.observe(picture);
  listen(less, "change", show);

  for (const b of [press, quiet]) if (b) b.hidden = false;
  show();

  const api = {
    go,
    pause,
    leave,
    show,
    // Plays a list on the page and shows the moment it ends in, without letting time pass.
    play(inputs, { seconds = 90, ...more } = {}) {
      m = through(match(rule, { ...options, calm, ...more }), inputs, seconds);
      calm = m.hand.calm;
      open = true;
      queue = [];
      show();
      return { is: m.is, paused: m.paused, seconds: m.steps * DT, said: m.said, state: m.state };
    },
    stop() {
      leaving.abort();
      watch.disconnect();
      cancelAnimationFrame(frame);
      open = false;
    },
    get is() {
      return root.dataset.game;
    },
  };
  root.game = api; // for tools: document.querySelector("[data-game]").game.play([…])
  return api;
}

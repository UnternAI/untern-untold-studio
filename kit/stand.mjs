// Shows one asset alone, so that a person or a tool can look at every state of it.
//
//   stand({ states: { closed() {}, opens(t) {}, turning(t) {} }, loops: ["turning"], changes: ["opens"], moments, sprite, sounds })
//
// states   a function per state. It gets t from 0 to 1 when the state is a loop or a change.
// loops    go round: t = 1 looks like t = 0.   changes   happen once: start and end differ.
// moments  { name: [0, 0.1, 0.3, 1] }: which t to picture, when four even steps would miss the point.
// sprite   { src, columns, rows, lanes: [[name, frames], …] }
// sounds   { name: { seconds, loop, make(context) } }: connect to context.destination.
export function stand({ states = {}, loops = [], changes = [], moments = {}, sprite = null, sounds = {} }) {
  const names = Object.keys(states);
  for (const l of [...loops, ...changes, ...Object.keys(moments)]) if (!states[l]) throw new Error(`"${l}" is not a state`);
  const show = async (name, t = 0) => {
    await states[name](t);
    document.documentElement.dataset.state = name;
  };

  // The tool drives the stand through this object.
  window.__stand = { names, loops, changes, moments, sprite, sounds: Object.keys(sounds), show, render };

  async function render(name) {
    const { seconds, loop = false, make } = sounds[name];
    const rate = 44100;
    const context = new OfflineAudioContext(1, Math.ceil(seconds * rate), rate);
    await make(context);
    const buffer = await context.startRendering();
    return { samples: buffer.getChannelData(0), rate, loop };
  }

  // For people: keys and buttons go through the states, loops run by themselves, a sound plays when asked.
  const bar = document.body.appendChild(document.createElement("nav"));
  bar.className = "stand-bar";
  bar.style.cssText = "position:fixed;inset:auto 0 0;display:flex;flex-wrap:wrap;gap:6px;padding:8px;font:14px system-ui";
  let current = names[0];
  for (const name of names) bar.append(button(name, () => (current = name)));
  for (const name of Object.keys(sounds)) bar.append(button(`♪ ${name}`, () => play(name)));
  if (new URLSearchParams(location.search).has("bare")) bar.remove();
  else if (names.length)
    requestAnimationFrame(function frame(time) {
      show(current, loops.includes(current) || changes.includes(current) ? (time / 2000) % 1 : 0);
      requestAnimationFrame(frame);
    });

  function button(text, act) {
    const b = document.createElement("button");
    b.textContent = text;
    b.onclick = act;
    return b;
  }
  async function play(name) {
    const { samples, rate } = await render(name);
    const context = new AudioContext();
    const buffer = context.createBuffer(1, samples.length, rate);
    buffer.copyToChannel(samples, 0);
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(context.destination);
    source.start();
  }
}

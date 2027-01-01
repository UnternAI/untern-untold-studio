// Draws every scene once before the reader gets there, so that nothing happens for the first time under the finger.
// Call it as soon as three.js is there. The still pictures lie over the canvas and the reader may scroll all the time. A whole page:
// tests/fixtures/warm/index.html.
//
//   const warmed = warm(renderer, [{ name: "oven", load, live: (on) => (still.hidden = on) }, …], {
//     at: () => ({ here: ["oven"], moving }),   // the scenes in sight now (two on the way between them), and whether the page moves
//     again: () => paint(),                     // the page's own drawing of what is in sight: warming uses the same canvas
//   });
//   in the page's own drawing: if (warmed.has("oven")) …          before that its still picture is there
//
// A list in the order in which the reader meets the scenes. For each, either at once or as what an async load() gives back, which is
// called when its turn comes, with all files of the scene in it:
//   scene, camera   one THREE.Scene for each scene, because its lights are part of every program: stage.world() in kit/stage.mjs
//   draw()          how the page draws it, with all its passes. Left out: renderer.render(scene, camera). It only draws. What is
//                   visible and where the camera stands is set outside of it, or the hidden things stay cold.
//   target          the render target the scene is drawn into, if it is not the canvas (sea.target from kit/water.mjs): another
//                   target needs other programs
//   live(on)        true: the scene may take the place of its still picture. false: the still picture has to come back.
// limit             seconds in which a scene may go live in sight (10), counted while the page can be seen. Later it waits until it
//                   is out of sight, and the work goes on only while the page rests.
//
// A scene that fails, or whose files do not come, keeps its still picture; the error is in the console and the others go on. For
// readers who want less motion do not call it at all.
//
// The order: programs, a fence, textures one per frame, a fence, one drawing, a fence. What still stops the page for a moment, behind
// the still pictures: shadows, a picture as environment, and passes of your own build their programs while they draw.
export function warm(renderer, scenes, { at, again, limit = 10 } = {}) {
  if (!at || !again) throw new Error("warm() needs at() and again(), or the reader sees it at work");
  const gl = renderer.getContext();
  const ready = new Set();
  const late = new Set(); // drawn once, and waiting until nobody looks
  const files = new Map(); // what load() has promised
  let work = Promise.resolve();
  let spent = 0;
  let last = 0;
  let round = 0;
  let open = 0; // scenes that are neither done nor given up
  let watching = false;
  let done;
  const all = new Promise((resolve) => (done = resolve));
  const seen = (s) => [at().here].flat().includes(s.name);

  // In one frame: from now on the page draws it, the page draws, the still picture goes.
  const go = (s) => {
    late.delete(s);
    ready.add(s.name);
    again();
    s.live?.(true);
  };
  // Runs beside the work, also while a file is on its way. It counts real time, however long a frame takes, but only while the page
  // can be seen.
  const watch = (time) => {
    watching = false;
    if (!open && !late.size) return;
    look();
    if (last) spent += (time - last) / 1000;
    last = time;
    for (const s of late) if (!seen(s)) go(s);
  };
  const look = () => {
    if (!watching) requestAnimationFrame(watch);
    watching = true;
  };
  const frame = async (mine) => {
    await new Promise(requestAnimationFrame);
    if (mine !== round) throw new Error("the context was lost");
  };
  const turn = async (mine) => {
    do await frame(mine);
    while (spent > limit && at().moving);
  };
  const fence = async (mine) => {
    const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    do await turn(mine);
    while (gl.getSyncParameter(f, gl.SYNC_STATUS) === gl.UNSIGNALED);
    gl.deleteSync(f);
  };

  async function one(s, mine) {
    await turn(mine);
    const { scene, camera, target = null, draw = () => renderer.render(scene, camera) } = await files.get(s);
    // A program that does not build is no error for three.js: it says so in the console and leaves the thing out.
    let broken = "";
    const before = renderer.debug.onShaderError;
    renderer.debug.onShaderError = (_, program, ...shaders) => {
      broken =
        [gl.getProgramInfoLog(program), ...shaders.map((x) => gl.getShaderInfoLog(x))].filter(Boolean).join("\n") || "no reason given";
    };
    try {
      await whole(renderer, scene, target, () => renderer.compileAsync(scene, camera));
      await fence(mine);
      for (const texture of textures(scene)) {
        renderer.initTexture(texture);
        await turn(mine);
      }
      await fence(mine);
      try {
        whole(renderer, scene, null, draw);
      } finally {
        again(); // in the same frame, so nobody sees the drawing above
      }
    } finally {
      renderer.debug.onShaderError = before;
    }
    if (broken) throw new Error(`a program does not build: ${broken}`);
    await fence(mine);
    if (spent > limit && seen(s)) late.add(s);
    else go(s);
  }
  // One scene after the other, also when the files of two come at the same time.
  const prepare = (s, mine) => {
    work = work
      .then(() => one(s, mine))
      .catch((error) => {
        if (mine !== round) return; // a new round has begun, or will when the context is back
        files.delete(s);
        console.error(`warm: "${s.name}" keeps its still picture.`, error);
      })
      .then(() => {
        if (mine === round) open--;
      });
    return work;
  };
  // The files of a scene have the time of the limit. Then the others go on, and it has its turn when they come.
  const come = async (s, mine) => {
    if (!files.has(s)) files.set(s, (async () => ({ ...s, ...(await s.load?.()) }))());
    const from = spent;
    let here = false;
    const say = () => (here = true);
    files.get(s).then(say, say);
    do await frame(mine);
    while (!here && spent - from < limit);
    return here;
  };
  async function start() {
    const mine = ++round;
    open = scenes.length;
    look();
    try {
      for (const s of scenes) {
        if (await come(s, mine)) await prepare(s, mine);
        else {
          console.error(`warm: the files of "${s.name}" have not come in ${limit} s. It keeps its still picture until they do.`);
          open--;
          const now = () => {
            if (mine !== round) return;
            open++;
            look();
            prepare(s, mine);
          };
          files.get(s).then(now, now);
        }
      }
      if (mine === round) done();
    } catch {
      // The context was lost while a file was on its way: the next round begins when it is back.
    }
  }
  globalThis.document?.addEventListener("visibilitychange", () => (last = 0));
  renderer.domElement.addEventListener("webglcontextlost", () => {
    round++;
    late.clear();
    for (const s of scenes) if (ready.delete(s.name)) s.live?.(false);
  });
  renderer.domElement.addEventListener("webglcontextrestored", start);
  start();
  if (typeof window !== "undefined") window.__ready = all; // the picture tools wait for it
  return { has: (name) => ready.has(name), all };
}

// What is hidden or beside the picture would be sent, and asked about, when it appears. So for one moment everything is in the picture.
// Lights stay as they are: one more would make other programs. A lamp that comes on later has its intensity at 0, not `visible = false`.
function whole(renderer, scene, target, act) {
  const shown = (o) => o.visible && (!o.parent || shown(o.parent));
  const before = renderer.getRenderTarget();
  const was = [];
  scene.traverse((o) => was.push([o, o.visible, o.frustumCulled, !o.isLight || shown(o)]));
  try {
    for (const [o, , , show] of was) Object.assign(o, { visible: show, frustumCulled: false });
    renderer.setRenderTarget(target);
    return act();
  } finally {
    renderer.setRenderTarget(before);
    for (const [o, visible, frustumCulled] of was) Object.assign(o, { visible, frustumCulled });
  }
}

function textures(scene) {
  const found = new Set([scene.background, scene.environment]);
  scene.traverse((o) => {
    for (const m of [o.material].flat()) {
      for (const value of Object.values(m ?? {})) found.add(value);
      for (const uniform of Object.values(m?.uniforms ?? {})) found.add(uniform.value);
    }
  });
  return [...found].filter((t) => t?.isTexture && !t.isRenderTargetTexture);
}

// A jointed person in three.js, built in code: one skinned mesh with one material, so a person costs one draw call.
//
//   const p = figure(THREE, { height: 1.62, build: 0.3, form: 1, age: 58, seed: 4, hair: { style: "bun" }, clothes: { apron: { colour: 0x8a3b2a } } });
//   scene.add(p.object);                          // metres, origin on the ground between the feet, faces +z
//   p.pose("stand", t);                           // sets the whole body, so call it first in every frame
//   p.grip("right", point, direction, { radius }); // then the hands; points are in the world, the thumb lies toward direction
//   p.look(point);                                // then the head and the eyes
//
// Poses: stand (loop), sit, bow (0 upright, 1 done; play them backwards to come up), walk (t is the way in metres; the body goes on from its object).
// No light and no clock in here. The same calls give the same picture.

import { bodyParts } from "./figure/body.mjs";
import { headParts } from "./figure/head.mjs";
import { bump, FINGERS, PALM, SIDE, TAU } from "./figure/shapes.mjs";
import { clamp, dice, drift, mix, smooth, span } from "./motion.mjs";

export function figure(THREE, options = {}) {
  const {
    height = 1.66,
    build = 0,
    form = 0.5,
    age = 35,
    seed = 1,
    skin = 0xb98058,
    iris = 0x3a2414,
    smile = 0.25,
    arms = "hang",
    detail = 1,
  } = options;
  const r = dice(seed * 101 + 13),
    old = clamp((age - 28) / 46),
    rgb = (hex) => new THREE.Color(hex).toArray(),
    { wet = 0, ...worn } = options.clothes ?? {};
  const clothes = { shoes: {}, ...worn, top: { colour: 0x6f7f86, sleeve: 0.9, ...worn.top }, bottom: { colour: 0x3a3d42, ...worn.bottom } }; // shoes: null is barefoot
  const hair = {
    style: old > 0.8 && form < 0.5 ? "bald" : "short",
    length: 1,
    colour: [0x17110e, 0x2a1b12, 0x3a2a20, 0x6b645c, 0xb9b3a8][Math.min(4, Math.floor(old * 5 + r() * 0.6))],
    ...options.hair,
  };
  const q = {
    build,
    form,
    old,
    seed,
    hair,
    clothes,
    rgb,
    wet: typeof wet === "function" ? wet : () => wet,
    shoulder: 0.1 + 0.008 * build - 0.012 * form,
    part: r() < 0.5 ? -1 : 1,
    open: mix(0.34, 0.27, old) * (1 - 0.18 * smile) * (0.94 + 0.12 * r()),
    smile,
    jaw: 0.2 * (r() - 0.45) - 0.06 * form,
    nose: 0.85 + 0.35 * r() + 0.1 * old,
    long: 0.96 + 0.09 * r(),
    ...options.face,
  };
  const at = { hips: [0, 0.53, 0], waist: [0, 0.585, 0], chest: [0, 0.68, -0.004], neck: [0, 0.824, -0.01], head: [0, 0.868, -0.002] },
    up = { waist: "hips", chest: "waist", neck: "chest", head: "neck" };
  for (const [s, k] of Object.entries(SIDE)) {
    Object.assign(at, {
      [`eye.${s}`]: 0,
      [`lid.${s}`]: 0,
      [`arm.${s}`]: [k * q.shoulder, 0.778, -0.006],
      [`fore.${s}`]: [k * q.shoulder, 0.61, -0.006],
      [`hand.${s}`]: [k * q.shoulder, 0.466, -0.006],
      [`thigh.${s}`]: [k * 0.052, 0.525, 0],
      [`shin.${s}`]: [k * 0.052, 0.284, 0],
      [`foot.${s}`]: [k * 0.052, 0.04, 0],
    });
    Object.assign(up, {
      [`eye.${s}`]: "head",
      [`lid.${s}`]: "head",
      [`arm.${s}`]: "chest",
      [`fore.${s}`]: `arm.${s}`,
      [`hand.${s}`]: `fore.${s}`,
      [`thigh.${s}`]: "hips",
      [`shin.${s}`]: `thigh.${s}`,
      [`foot.${s}`]: `shin.${s}`,
    });
    for (const n of ["finger0", "finger1", "finger2", "finger3", "thumb"])
      for (const j of [0, 1, 2]) {
        at[`${n}${j}.${s}`] = 0;
        up[`${n}${j}.${s}`] = j ? `${n}${j - 1}.${s}` : `hand.${s}`;
      }
  }
  const out = { pos: [], colour: [], grain: [], bone: [], weight: [], index: [], steps: detail > 0.8 ? 3 : 1, names: Object.keys(at), at };
  const C = { skin: rgb(skin), hair: rgb(hair.colour), iris: rgb(iris) };
  headParts(out, q, C, detail);
  bodyParts(out, q, C, detail);
  const g = new THREE.BufferGeometry();
  for (const [name, list, n] of [
    ["position", out.pos, 3],
    ["color", out.colour, 4],
    ["grain", out.grain, 2],
    ["skinWeight", out.weight, 4],
  ])
    g.setAttribute(name, new THREE.Float32BufferAttribute(list, n));
  g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(out.bone, 4));
  g.setIndex(out.index);
  g.computeVertexNormals();
  const b = {};
  for (const n of out.names) {
    b[n] = new THREE.Bone();
    b[n].name = n;
    b[n].position.set(...at[n]);
    if (up[n]) {
      b[n].position.sub(new THREE.Vector3(...at[up[n]]));
      b[up[n]].add(b[n]);
    }
  }
  const root = new THREE.Group(),
    object = new THREE.Group(),
    material = surface(THREE),
    mesh = new THREE.SkinnedMesh(g, material);
  b.hips.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(out.names.map((n) => b[n]));
  root.add(b.hips, mesh);
  root.scale.setScalar(height);
  object.add(root);
  object.updateMatrixWorld(true);
  mesh.bind(skeleton, new THREE.Matrix4());
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false; // its box is that of the building pose
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
    Q = () => new THREE.Quaternion(),
    where = (o) => {
      o.updateWorldMatrix(true, false);
      return V().setFromMatrixPosition(o.matrixWorld);
    },
    facing = (o) => {
      o.updateWorldMatrix(true, false);
      return o.getWorldQuaternion(Q());
    };
  const here = (x, y, z) => {
    root.updateWorldMatrix(true, false);
    return root.localToWorld(V(x, y, z));
  };
  const point = (bone, child, to) => {
    bone.parent.updateWorldMatrix(true, false);
    bone.quaternion.setFromUnitVectors(
      child.position.clone().normalize(),
      bone.parent.worldToLocal(to.clone()).sub(bone.position).normalize(),
    );
  };
  // two bones and a goal; the middle joint goes toward pole. Gives back how far the goal is out of reach.
  const limb = (a, m, e, goal, pole) => {
    const size = root.getWorldScale(V()).y,
      one = m.position.length() * size,
      two = e.position.length() * size,
      from = where(a),
      d = goal.clone().sub(from),
      far = d.length(),
      use = clamp(far, Math.abs(one - two) + 1e-4, (one + two) * 0.9995);
    d.normalize();
    const along = (one * one - two * two + use * use) / (2 * use),
      n = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
    point(
      a,
      m,
      from
        .clone()
        .addScaledVector(d, along)
        .addScaledVector(n, Math.sqrt(Math.max(0, one * one - along * along))),
    );
    point(m, e, from.clone().addScaledVector(d, use));
    return Math.max(0, far - use);
  };
  const curl = (s, much) => {
    for (const i of FINGERS.keys())
      for (const [j, n] of [0.8, 1.1, 0.7].entries()) b[`finger${i}${j}.${s}`].rotation.set(0, 0, -SIDE[s] * n * much * (0.8 + 0.13 * i));
    for (const [j, [x, z]] of [
      [-0.3, 0.32],
      [0.08, 0.35 * much],
      [0, 0.7 * much],
    ].entries())
      b[`thumb${j}.${s}`].rotation.set(x, 0, -SIDE[s] * z);
  };
  // Closes every finger joint by joint until it touches a round thing of this radius, as a real hand does.
  const wrap = (s, radius, close) => {
    const k = SIDE[s],
      turn = (name, x, z, order = "XYZ") => {
        const o = b[`${name}.${s}`];
        o.quaternion.slerp(Q().setFromEuler(new THREE.Euler(x, 0, z, order)), close);
      };
    const bend = (n, d, z, thick, parts, start, way, most, put) => {
      const cn = PALM.deep + radius,
        cd = PALM.at + PALM.tilt * z;
      let last = start;
      parts.forEach((long, j) => {
        const free = (a) =>
          [0.35, 0.7, 1].every(
            (t) => Math.hypot(n + Math.sin(a) * long * t - cn, d + Math.cos(a) * long * t - cd) >= radius + thick * 0.93,
          );
        let a = last;
        while (Math.abs(a - last) < most[j] && free(a + way * 0.02)) a += way * 0.02;
        put(j, a, a - last);
        n += Math.sin(a) * long;
        d += Math.cos(a) * long;
        last = a;
      });
    };
    for (const [i, f] of FINGERS.entries())
      bend(
        0,
        0.054,
        f.z,
        f.thick,
        [0.45, 0.3, 0.25].map((n) => n * f.long),
        0,
        1,
        [1.6, 1.85, 1.2],
        (j, _, by) => turn(`finger${i}${j}`, 0, -k * by),
      );
    bend(0.004, 0.014, 0.0295, 0.0071, [0.0237, 0.02, 0.0165], 2.2, -1, [1.9, 1.1, 1.3], (j, a, by) =>
      j ? turn(`thumb${j}`, j === 1 ? 0.5 : 0, -k * by) : turn("thumb0", -0.5, -k * a, "ZYX"),
    );
  };
  const elbowOut = (s) => V(SIDE[s] * 0.95, -0.65, -0.12).applyQuaternion(facing(b.chest)),
    basis = (x, y, z) => new THREE.Matrix4().makeBasis(x, y, z);
  let held = [];
  // Puts the hand so that the place offset in it lies on goal. frame(up) gives the turn of the hand once the elbow is known.
  const bring = (s, goal, offset, frame, { pole, lean = true }) => {
    const arm = b[`arm.${s}`],
      fore = b[`fore.${s}`],
      hand = b[`hand.${s}`];
    let turned, gap;
    const solve = () => {
      let elbow = where(fore);
      for (let i = 0; i < 6; i++) {
        turned = Q().setFromRotationMatrix(frame(elbow.clone().sub(goal).normalize()));
        gap = limb(arm, fore, hand, goal.clone().sub(offset.clone().multiplyScalar(height).applyQuaternion(turned)), pole ?? elbowOut(s));
        elbow = where(fore);
      }
      let wring = facing(fore).invert().multiply(turned);
      wring = 2 * Math.atan2(wring.y, wring.w);
      fore.quaternion.multiply(Q().setFromAxisAngle(V(0, 1, 0), 0.8 * Math.atan2(Math.sin(wring), Math.cos(wring)))); // a wrist cannot turn alone
      hand.quaternion.copy(facing(fore).invert().multiply(turned));
    };
    solve();
    for (let i = 0; lean && gap > 1e-4 && i < 5; i++) {
      const from = where(b.waist),
        high = where(arm).sub(from),
        axis = high.clone().cross(goal.clone().sub(from)).normalize().applyQuaternion(facing(b.waist.parent).invert());
      b.waist.quaternion.premultiply(Q().setFromAxisAngle(axis, Math.min(0.2, (1.15 * gap) / high.length())));
      for (const again of held) again();
      solve();
    }
    held.push(solve);
    return gap;
  };
  const foot = (s, x, z, { y = 0, yaw = 0, pitch = 0 } = {}) => {
    // heel up: it turns on the ball of the foot; toes up: on the heel. That place stays where it was put.
    const on = V(0, -0.04, pitch > 0 ? 0.064 : -0.034),
      way = Q().setFromAxisAngle(V(0, 1, 0), yaw),
      full = way.clone().multiply(Q().setFromAxisAngle(V(1, 0, 0), pitch));
    const ankle = V(x, 0.04 + y, z)
        .add(on.clone().applyQuaternion(way))
        .sub(on.applyQuaternion(full)),
      turned = facing(root);
    limb(
      b[`thigh.${s}`],
      b[`shin.${s}`],
      b[`foot.${s}`],
      here(...ankle.toArray()),
      V(Math.sin(yaw) * 0.8, 0.15, 1).applyQuaternion(turned),
    );
    b[`foot.${s}`].quaternion.copy(facing(b[`shin.${s}`]).invert().multiply(turned).multiply(full));
  };
  const hang = (s, swing = 0, bent = 0.3) => {
    const k = SIDE[s];
    b[`arm.${s}`].rotation.set(swing, 0, k * (0.13 + 0.05 * build + 0.03 * old));
    b[`fore.${s}`].rotation.set(-bent, -k * 0.35, -k * 0.06);
    b[`hand.${s}`].rotation.set(0.08, 0, -k * 0.05);
    curl(s, 0.5);
  };
  const trunk = (x, y = 0, z = 0) => {
    b.waist.rotation.set(0.02 + 0.14 * old + x * 0.55, y * 0.4, z * 0.6);
    b.chest.rotation.set(0.02 + 0.17 * old + x * 0.45, y * 0.6, z * 0.4);
    b.neck.rotation.set(0.05 + 0.12 * old, 0, 0);
    b.head.rotation.set(-0.07 - 0.3 * old, 0, 0);
  };
  const lids = (shut) => {
    for (const s of ["left", "right"]) {
      b[`lid.${s}`].rotation.set(shut * (q.open * 1.72 + 0.1), 0, 0);
      b[`eye.${s}`].rotation.set(0, 0, 0);
    }
  };
  const heavy = r() < 0.5 ? "left" : "right",
    light = heavy === "left" ? "right" : "left",
    winks = 0.25 + 0.5 * r(),
    nod = 0.1 * (r() - 0.5),
    m = SIDE[heavy],
    step = 0.34 * (1 - 0.2 * old);
  const rest = {
    hang() {
      hang(heavy, 0.1, 0.42);
      hang(light, -0.1, 0.72);
    },
    clasp() {
      rest.hang();
      person.reach("left", here(0.012, 0.515, 0.125 + 0.03 * Math.max(0, build)), { palm: [0, 0, -1], close: 0.9 });
      person.reach("right", here(-0.004, 0.52, 0.108 + 0.03 * Math.max(0, build)), { palm: [0, 0, -1], close: 0.7 });
    },
    hip() {
      rest.hang();
      person.reach(light, here(-m * (0.108 + 0.012 * build), 0.565, 0.02), {
        palm: [m, -0.2, 0],
        close: 0.55,
        pole: V(-m, 0.1, -0.5).applyQuaternion(facing(root)),
      });
    },
    back() {
      rest.hang();
      person.reach("left", here(0.01, 0.5, -0.115), { palm: [0, 0, 1], close: 0.6, pole: V(0.7, 0, -0.8).applyQuaternion(facing(root)) });
      person.reach("right", here(-0.01, 0.515, -0.1), {
        palm: [0, 0, 1],
        close: 0.6,
        pole: V(-0.7, 0, -0.8).applyQuaternion(facing(root)),
      });
    },
  };
  const poses = {
    stand(t, { arms: how = arms } = {}) {
      const breath = Math.sin(t * TAU),
        shift = 0.016 + 0.002 * Math.sin(t * TAU + 1);
      b.hips.position.set(m * shift, 0.5215, 0);
      b.hips.rotation.set(0, -m * 0.08, m * 0.05);
      trunk(0.02 - 0.012 * breath, m * 0.1, -m * 0.085);
      b.neck.rotation.z = m * 0.03;
      b.head.rotation.z = nod;
      b.head.rotation.x += 0.006 * breath;
      foot(heavy, m * 0.05, -0.008, { yaw: m * 0.14 });
      foot(light, -m * 0.074, 0.045, { yaw: -m * 0.38 });
      rest[how]();
      lids(bump(t - Math.floor(t) - winks, 0.012));
    },
    sit(t, { seat = 0.45, arms: how = "knees" } = {}) {
      const d = smooth(t),
        y = seat / height + 0.062;
      b.hips.position.set(0, mix(0.522, y, d), -0.21 * smooth(t * 1.25));
      b.hips.rotation.set(0.35 * Math.sin(Math.PI * d) - 0.06 * d, 0, 0);
      trunk(0.45 * Math.sin(Math.PI * d) + 0.12 * d);
      foot("left", 0.062, 0.015, { yaw: 0.16 });
      foot("right", -0.068, 0.045, { yaw: -0.24 });
      hang("left", -0.1, 0.3);
      hang("right", -0.1, 0.3);
      if (how === "knees")
        for (const [s, k] of Object.entries(SIDE))
          person.reach(s, here(k * 0.066, y + 0.07, k > 0 ? -0.04 : -0.07), {
            palm: [k * -0.15, -1, 0],
            close: 0.35,
            t: smooth(span(t, 0.35, 1)),
            lean: false,
          });
      lids(0);
    },
    bow(t) {
      const d = smooth(t);
      b.hips.position.set(0, 0.522 - 0.006 * d, -0.075 * d);
      b.hips.rotation.set(0.52 * d, 0, 0);
      trunk(0.55 * d);
      b.neck.rotation.x += 0.12 * d;
      b.head.rotation.x += 0.16 * d;
      foot("left", 0.055, 0, { yaw: 0.12 });
      foot("right", -0.055, 0, { yaw: -0.12 });
      for (const [s, k] of Object.entries(SIDE)) {
        hang(s, 0.06, 0.36);
        person.reach(s, here(k * 0.062, 0.4, 0.05), {
          palm: [0, -0.35, -1],
          close: 0.25,
          t: d,
          lean: false,
          pole: V(k * 0.35, 0.1, -1).applyQuaternion(facing(root)),
        });
      }
      lids(0.35 * d);
    },
    // The way moves the legs, not the clock. For six tenths of its cycle a foot stands still on the ground while the body goes over it.
    walk(way, { step: wide = step } = {}) {
      const go = way / height,
        turn = go / (2 * wide),
        f = (s) => {
          const x = turn + (s === "left" ? 0 : 0.5);
          return x - Math.floor(x);
        },
        c = Math.cos(TAU * f("right"));
      b.hips.position.set(
        0.01 * Math.sin(TAU * f("left")),
        Math.min(0.508, 0.051 + Math.sqrt(Math.max(0.1, 0.23 - (0.6 * wide) ** 2))) - 0.012 * Math.cos(2 * TAU * (turn - 0.05)),
        go,
      );
      b.hips.rotation.set(0.03, 0.12 * c, 0.03 * Math.sin(TAU * f("left")));
      trunk(0.06, -0.26 * c, -0.03 * Math.sin(TAU * f("left")));
      b.neck.rotation.y = 0.07 * c;
      b.head.rotation.y = 0.07 * c;
      for (const [s, k] of Object.entries(SIDE)) {
        const x = f(s),
          put = go - 2 * wide * x + 0.6 * wide,
          fly = span(x, 0.6, 1);
        foot(s, k * 0.042, put + 2 * wide * smooth(fly), {
          yaw: k * 0.1,
          y: 0.03 * Math.sin(Math.PI * fly) ** 2,
          pitch: fly ? mix(0.7, -0.3, smooth(fly)) : 0.7 * smooth(span(x, 0.34, 0.6)) - 0.3 * (1 - smooth(span(x, 0, 0.1))),
        });
        hang(s, 0.42 * Math.cos(TAU * x) - 0.04, 0.4 - 0.22 * Math.cos(TAU * x));
      }
      lids(0);
    },
  };
  const vector = (p) => (p.isVector3 ? p.clone() : V(...p));
  const person = {
    object,
    mesh,
    bones: b,
    height,
    step: step * height,
    pose(name, t = 0, more) {
      held = [];
      poses[name](t, more);
    },
    // close 0 … 1 lets go and takes hold. Gives back how many metres are missing; 0 means the hand is there.
    grip(side, at, direction, { radius = 0.015, close = 1, ...more } = {}) {
      const k = SIDE[side],
        way = vector(direction).normalize(),
        thin = radius / height,
        slant = V(0, -PALM.tilt, 1).normalize(),
        own = basis(V(1, 0, 0), V(0, 1, PALM.tilt).normalize(), slant).transpose();
      const gap = bring(
        side,
        vector(at),
        V(-k * (PALM.deep + thin), -PALM.at, 0),
        (toElbow) => {
          const y = toElbow.addScaledVector(way, -toElbow.dot(way)).normalize();
          return basis(y.clone().cross(way), y, way).multiply(own);
        },
        more,
      );
      curl(side, 0.25);
      wrap(side, thin, close);
      return gap;
    },
    // An open hand goes to a place, on a small arc; palm is where it looks, seen from the person.
    reach(side, at, { palm = [0, -1, 0], close = 0.2, t = 1, ...more } = {}) {
      const k = SIDE[side],
        inHand = V(-k * 0.012, -0.056, 0),
        face = V(...palm).applyQuaternion(facing(root)),
        hand = b[`hand.${side}`],
        before = facing(hand),
        from = hand.localToWorld(inHand.clone());
      const goal = from.lerp(vector(at), t).add(V(0, 0.04 * height * Math.sin(Math.PI * t), 0));
      const gap = bring(
        side,
        goal,
        inHand,
        (y) => {
          const x = face.clone().addScaledVector(y, -face.dot(y)).normalize().multiplyScalar(-k),
            full = Q().setFromRotationMatrix(basis(x, y, x.clone().cross(y)));
          return new THREE.Matrix4().makeRotationFromQuaternion(before.clone().slerp(full, t));
        },
        more,
      );
      curl(side, mix(0.5, close, t));
      return gap;
    },
    // The head does most of the way, the eyes the rest; both stop where a neck would.
    look(at, much = 1) {
      const d = where(b["eye.left"]).lerp(where(b["eye.right"]), 0.5),
        to = vector(at).sub(d).applyQuaternion(facing(b.chest).invert()),
        yaw = Math.atan2(to.x, to.z),
        pitch = -Math.atan2(to.y, Math.hypot(to.x, to.z));
      const y = clamp(yaw * 0.86, -1.15, 1.15) * much,
        x = clamp(pitch * 0.8, -0.7, 0.75),
        tip = b.head.rotation.z;
      b.neck.rotation.set(mix(b.neck.rotation.x, x * 0.35 + 0.06 * old, much), y * 0.38, b.neck.rotation.z);
      b.head.rotation.set(mix(b.head.rotation.x, x * 0.65 - 0.06 * old, much), y * 0.62, tip);
      b.head.updateWorldMatrix(true, false);
      for (const s of ["left", "right"]) {
        const e = b[`eye.${s}`],
          line = b.head.worldToLocal(vector(at)).sub(e.position),
          down = clamp(-Math.atan2(line.y, Math.hypot(line.x, line.z)), -0.35, 0.4) * much;
        e.rotation.set(down, clamp(Math.atan2(line.x, line.z), -0.5, 0.5) * much, 0, "YXZ");
        b[`lid.${s}`].rotation.x += Math.max(-0.12, down * 0.6);
      }
    },
    blink: lids,
    dim(light) {
      material.color.setScalar(light);
    }, // half dark without a lamp of its own
    dispose() {
      g.dispose();
      material.dispose();
      skeleton.dispose();
    },
  };
  person.pose("stand");
  return person;
}

// One surface for skin, cloth and hair: the fourth number of the colour says how dry it is, the grain how rough.
function surface(THREE) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec2 grain; varying vec2 vGrain; varying vec3 vRest;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvGrain = grain; vRest = position;");
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec2 vGrain; varying vec3 vRest;
        float chance(vec3 p) { p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float cloud(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(chance(i), chance(i + vec3(1, 0, 0)), f.x), mix(chance(i + vec3(0, 1, 0)), chance(i + vec3(1, 1, 0)), f.x), f.y),
            mix(mix(chance(i + vec3(0, 0, 1)), chance(i + vec3(1, 0, 1)), f.x), mix(chance(i + vec3(0, 1, 1)), chance(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        float fold = cloud(vRest * vec3(1.0, 0.6, 1.0) * vGrain.y) + 0.5 * cloud(vRest * vGrain.y * 2.3), dry = vColor.a;
        diffuseColor.rgb *= 0.9 + 0.13 * fold;`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
        float drip = cloud(vRest * vec3(70.0, 8.0, 70.0));
        roughnessFactor = clamp(mix(0.2, 0.95, dry) + 0.4 * (drip - 0.6) * smoothstep(0.9, 0.6, dry) * step(0.08, dry), 0.07, 1.0);`,
      )
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        vec3 seen = -vViewPosition, ax = dFdx(seen), ay = dFdy(seen), n1 = cross(ay, normal), n2 = cross(normal, ax);
        float far = smoothstep(0.9, 0.3, length(fwidth(vRest)) * vGrain.y), high = fold * vGrain.x * 1.6 * far, turn = dot(ax, n1);
        normal = normalize(abs(turn) * normal - sign(turn) * (dFdx(high) * n1 + dFdy(high) * n2));`,
      );
  };
  return m;
}

// Several people who are not one person several times. near of them stand close, whole and in the light, and look at `look`;
// the others stand behind, darker, turned away. Colours come from you: skins, tops, bottoms (lists), clothes(i, near) for more.
export function group(
  THREE,
  {
    count = 8,
    near = 3,
    seed = 1,
    width = 2.4,
    look = [0, 1.5, 4],
    half = 0.3,
    skins = [0x8a5638, 0xb98058, 0xd7a47e, 0x6b4029, 0xc8926a],
    tops = [0x7c8a86, 0xa8925f, 0x5a6472, 0x8d5a48, 0xb9b2a0],
    bottoms = [0x39404a, 0x4b4238, 0x2f3331],
    clothes = () => ({}),
    people = [],
  } = {},
) {
  const r = dice(seed * 77 + 5),
    object = new THREE.Group();
  // spread over the whole range first, then shuffled: chance alone likes to repeat itself
  const spread = () => {
    const l = Array.from({ length: count }, (_, i) => (i + 0.15 + 0.7 * r()) / count);
    for (let i = count - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [l[i], l[j]] = [l[j], l[i]];
    }
    return l;
  };
  const [tall, heavy, years, cut, way] = [spread(), spread(), spread(), spread(), spread()],
    pick = (l, i) => l[Math.floor(i * 1.618 + seed) % l.length];
  const all = Array.from({ length: count }, (_, i) => {
    const close = i < near,
      form = i % 2 ? 0.95 - 0.2 * r() : 0.2 * r(),
      age = 17 + 62 * years[i];
    const p = figure(THREE, {
      height: 1.5 + 0.34 * tall[i] - 0.07 * form,
      build: -0.85 + 1.75 * heavy[i],
      form,
      age,
      seed: seed * 40 + i,
      skin: pick(skins, i),
      smile: 0.1 + 0.6 * r(),
      detail: close ? 1 : 0.55,
      arms: ["clasp", "hip", "hang", "back"][i % 4],
      hair: { style: form > 0.5 ? (cut[i] < 0.5 ? "bun" : "long") : age > 60 ? "bald" : "short", length: 0.7 + 0.7 * cut[i] },
      clothes: {
        top: {
          colour: pick(tops, i),
          sleeve: [0.95, 0.6, 0.3][i % 3],
          hem: 0.48 - 0.12 * cut[i],
          tucked: i % 3 === 2,
          loose: 0.2 + 0.8 * r(),
        },
        coat: i % 3 === 1 ? { colour: pick(tops, i + 2), hem: 0.5 - 0.2 * cut[i], sleeves: heavy[i] > 0.4 } : null,
        bottom: {
          colour: pick(bottoms, i),
          kind: form > 0.5 && cut[i] > 0.4 ? "skirt" : "trousers",
          length: form > 0.5 ? 0.75 : 1,
          loose: r(),
        },
        ...clothes(i, close),
      },
      ...people[i],
    });
    const row = Math.floor((i - near) / Math.ceil((count - near) / 2)),
      inRow = Math.ceil((count - near) / 2),
      n = close ? i - (near - 1) / 2 : ((i - near) % inRow) - (inRow - 1) / 2 + (row % 2 ? 0.4 : -0.1);
    const x = close ? (n * width) / Math.max(2.6, near + 0.6) : (n * width * 1.15) / inRow,
      z = close ? 0.24 * Math.cos(n * 2.1 + seed) : -0.85 - 0.75 * row - 0.25 * r();
    p.object.position.set(x + 0.08 * (r() - 0.5), 0, z);
    p.object.rotation.y = close ? -0.32 * n + 0.3 * (way[i] - 0.5) : (n < 0 ? 1 : -1) * (1.4 + 1.7 * way[i]);
    if (!close) p.dim(half);
    object.add(p.object);
    return p;
  });
  const mind = all.map(() => r());
  return {
    object,
    people: all,
    near: all.slice(0, near),
    // t goes round once; everybody breathes at another moment. bow 0 … 1: one after another, the near ones deepest.
    pose(t = 0, { bow = 0 } = {}) {
      all.forEach((p, i) => {
        const d = smooth(span(bow, 0.3 * mind[i], 0.7 + 0.3 * mind[i]));
        if (d > 0) p.pose("bow", d * (i < near ? 1 : 0.8));
        else p.pose("stand", t + mind[i]);
        if (i >= near) p.look(p.object.localToWorld(new THREE.Vector3(1.5 * drift(3 * mind[i], i), 1.1 + 0.4 * mind[i], 2)), 0.8);
        else if (i === 1 && near > 2)
          p.look(all[0].bones.head.getWorldPosition(new THREE.Vector3()), (1 - d) * 0.75); // one of them looks at a neighbour
        else p.look(look, 1 - d);
      });
    },
  };
}

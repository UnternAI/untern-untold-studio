// A worked example for kit/game.mjs: the third hook. Six blows bend an iron bar into a coat hook, but only while it is yellow.
// The rule: "Strike while the iron is yellow." Hold keeps the iron in the fire, letting go is the blow.
// What a player knows afterwards: yellow iron gives way, red iron only gets marks, white iron burns.

export const BLOWS = 6;
export const YELLOW = [0.74, 0.9]; // heat runs from 0, black, to 1.15, burning
const COLOURS = [
  [0.22, "Black"],
  [0.5, "Dark red"],
  [YELLOW[0], "Orange"],
  [YELLOW[1], "Yellow, now!"],
  [9, "White: too hot!"],
];
export const colour = (heat) => COLOURS.find(([to]) => heat < to)[1];

// The fire is never twice the same, so counting does not help. Looking does.
const fan = (chance) => 0.17 + 0.07 * chance();

export const rule = {
  holds: true,
  start: ({ chance }) => ({
    heat: 0,
    glow: 0, // heat as it is drawn: after a blow the colour fades and does not jump
    blows: 0,
    bend: 0, // follows blows, so that the iron moves and does not jump
    fire: false,
    place: 1, // follows fire: 0 in the coals, 1 on the anvil
    since: 9, // seconds since the last blow
    last: "", // what the last blow did: good, cold, white
    marks: [], // where cold blows left a dent
    misses: 0,
    taken: false, // the smith has pulled the iron out; let go before it goes back in
    fan: fan(chance),
    over: "",
  }),

  step(s, hand, dt) {
    s.since += dt;
    s.bend += (s.blows - s.bend) * (1 - Math.exp(-22 * dt));
    if (hand.released && !s.taken && !s.over) blow(s, hand);
    if (!hand.down) s.taken = false;
    s.fire = hand.down && !s.taken && !s.over;
    s.place += ((s.fire ? 0 : 1) - s.place) * (1 - Math.exp(-(s.fire ? 12 : 30) * dt));
    s.glow = s.heat + Math.max(0, s.glow - s.heat) * Math.exp(-5 * dt);
    if (!s.fire) {
      s.heat = Math.max(0, s.heat - 0.04 * dt);
      return;
    }
    // Without hurry the bellows are gentle: the iron gets yellow and stays yellow.
    s.heat = hand.calm ? Math.min((YELLOW[0] + YELLOW[1]) / 2, s.heat + s.fan * dt) : s.heat + s.fan * dt;
    if (s.heat > 1.15) {
      s.taken = true;
      miss(s, "saved", 0.5);
    }
  },

  tell(s) {
    if (s.over) {
      const marks = s.marks.length;
      return `Six blows, and the third hook is on the wall.${marks ? ` The ${marks === 1 ? "dent is" : `${marks} dents are`} yours.` : ""}`;
    }
    if (s.fire) return colour(s.heat);
    return {
      "": "The iron is black. Hold it in the fire until it is yellow.",
      good: `It gives way. ${s.blows} of ${BLOWS}.`,
      cold: "Still too cold: it rang and did not move. Give it longer.",
      white: "White iron burns. Let go a little sooner.",
      saved: "It began to burn, so the smith took it out. Let go, and try again.",
    }[s.last];
  },
};

function blow(s, hand) {
  // After each miss the window opens by about a third, up to a limit: orange may pass, red never does.
  const wide = 0.05 * Math.min(s.misses, 3);
  s.since = 0;
  s.place = 1; // the answer to letting go is there in the next picture
  if (s.heat < YELLOW[0] - wide) {
    if (s.heat > 0.3 && s.marks.length < 5) s.marks.push(0.5 + 0.45 * hand.chance());
    return miss(s, "cold", Math.max(0, s.heat - 0.12));
  }
  if (s.heat > YELLOW[1] + wide / 2) return miss(s, "white", 0.5);
  s.blows++;
  s.last = "good";
  s.heat = 0.34;
  s.fan = fan(hand.chance);
  if (s.blows === BLOWS) s.over = "hook";
}
function miss(s, why, heat) {
  if (s.heat > 0.3) s.misses++; // drumming on black iron is not trying
  s.last = why;
  s.heat = heat;
}

// Three players, for tests: play(rule, right.inputs) must end as right.end says. Seconds count from Start.
export const right = {
  inputs: [
    [0.6, "down"],
    [4.45, "up"],
    [5.15, "down"],
    [8.15, "up"],
    [8.85, "down"],
    [11.32, "up"],
    [12.02, "down"],
    [14.15, "up"],
    [14.85, "down"],
    [17, "up"],
    [17.7, "down"],
    [20.38, "up"],
  ],
  end: { is: "done", over: "hook", blows: 6, misses: 0, says: "Six blows, and the third hook is on the wall." },
};
// Nobody loses. The game waits, then rests.
export const nothing = {
  inputs: [],
  end: { is: "started", paused: true, over: "", blows: 0, misses: 0, says: "The iron is black. Hold it in the fire until it is yellow." },
};
// Lets go while it is red, twice, then holds for ever.
export const wrong = {
  inputs: [
    [0.6, "down"],
    [3, "up"],
    [3.8, "down"],
    [4.9, "up"],
    [6, "down"],
  ],
  end: {
    is: "playing",
    paused: true,
    over: "",
    blows: 0,
    misses: 3,
    says: "It began to burn, so the smith took it out. Let go, and try again.",
    said: "Still too cold: it rang and did not move. Give it longer.", // on the way
  },
};
// The same end without speed and without holding: a tap puts it in, a tap takes it out.
export const slow = {
  options: { calm: true },
  inputs: [1, 9, 12, 20, 23, 31, 34, 42, 45, 53, 56, 64].map((t) => [t, "tap"]),
  end: { is: "done", over: "hook", blows: 6, misses: 0, says: "Six blows, and the third hook is on the wall." },
};

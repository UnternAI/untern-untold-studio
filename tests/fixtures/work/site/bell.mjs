// A small bell: four partials that die away.
export function bell(context) {
  const now = context.currentTime;
  [
    [1, 0.3],
    [2.01, 0.16],
    [2.98, 0.1],
    [4.2, 0.05],
  ].forEach(([ratio, loud], i) => {
    const tone = context.createOscillator();
    const gain = context.createGain();
    tone.frequency.value = 620 * ratio;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(loud, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6 / (1 + i * 0.5));
    gain.gain.linearRampToValueAtTime(0, now + 1.8);
    tone.connect(gain).connect(context.destination);
    tone.start(now);
    tone.stop(now + 1.9);
  });
}

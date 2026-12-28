# Motion presets — the keyframe library

Copy the blocks you need into the file's `<style>`. Every preset loops seamlessly on its own
and composes with the others when you respect the **motion budget**:

```
five layers, one element each — two animations on ONE element do not compose,
the later one simply wins, so anything sharing an element shares one track:

  #character      the state's personality   breathe / hop / sway / bob / …
  #tilt           head roll                 ≤3°,  1.7 × the turn period
  #squash         vertical squash           ≤1%,  1.1 × the turn period
  #eye-l/#eye-r   the 3D orbit              rotateY under perspective
  .lens           foreshortening + blink    one track, blink folded in at 93%
  (+ ≤1 fx overlay, + optional #feature twitch / #limb wave)

loop       turn 9 s idle, 2–5 s active; root 2–4.5 s calm, 0.4–1.2 s energetic; fx 1.1–3 s
periods    keep the layers coprime (9 / 15.3 / 9.9) so the combination never visibly repeats
amplitude  idle ≤ 3 % of body (scale 1.02–1.035, ≤ 9 px travel); energetic ≤ 14 px
easing     ease-in-out for everything organic; cubic-bezier(.45,0,.55,1) for hops;
           ease-out for things that rise; ease-in for things that fall
```

**Never sample a smooth curve into a row of keyframes.** CSS applies the timing function to
*every segment*, so 13 sampled stops with `ease-in-out` brake to a stop 13 times per cycle —
measurably, and it looks like stuttering. If a motion needs a continuous curve, express it as
something the browser interpolates itself (that is why the head turn is a real `rotateY`), or
fall back to `linear` between dense samples. `ease-in-out` on three keyframes is fine and
correct: the extremes are genuine turning points where the motion really does reverse.

Seamless loops: back-and-forth motions use `infinite alternate`; one-shot motions (blink,
nod, shake, pop) make the `0%` and `100%` keyframes identical; overlays fade to `opacity: 0`
at both ends. Desynchronize paired eyes with `animation-delay: .06s`, and overlay copies with
delays of ⅓ of the duration.

## Base block (always)

```css
#character, #mouth, #limb-l, #limb-r, .fx, .fx * { transform-box: fill-box; }
.pose { transform-box: view-box; }
#character { transform-origin: 50% 100%; }
#tilt   { transform-box: fill-box; transform-origin: 50% 50%; }
#squash { transform-box: fill-box; transform-origin: 50% 100%; }
.lens   { transform-box: fill-box; transform-origin: 50% 50%; }
/* the lenses orbit the HEAD axis, not their own centre — hence view-box */
#eye-l, #eye-r { transform-box: view-box; transform-origin: <cx>px <cy>px; }
@media (prefers-reduced-motion: reduce) { .rig, .rig *, .fx, .fx * { animation: none !important; } }
```

## The head turn (`#eye-l`, `#eye-r`, `.lens`) — the layer that makes it alive

`compose.py` emits this from the body's bbox; `yaw_css()` is the source of truth. The shape
of it, for hand-assembly:

```css
#eyes          { perspective: 1700px; }
#eye-l, #eye-r { transform: translateZ(R·cos 26°); animation: yaw 9s ease-in-out infinite; }
@keyframes yaw { 0%,100% { transform: rotateY(-28deg) translateZ(R·cos 26°); }
                 50%     { transform: rotateY( 28deg) translateZ(R·cos 26°); } }
/* the per-eye foreshortening, cos(26° ± φ), as plain 2-D scaleX with the blink folded in */
#eye-l .lens   { animation: lensl 9s ease-in-out infinite; }
```

Amplitude by mood: 8° dejected, 16–22° gentle, 28° default idle, 34–40° actively scanning.
`R = gap / sin 26°`, where `gap` is half the eye spacing. Switch the turn off entirely for
`sleep` and `offline` — the static half of the block still runs, so the resting face is
identical.

## Root motions (`#character`)

```css
/* breathe — idle. 3.2s; sleep uses 4.6s with scale(1.03,1.05) */
#character { animation: breathe 3.2s ease-in-out infinite alternate; }
@keyframes breathe { from { transform: scale(1,1); } to { transform: scale(1.02,1.035); } }

/* sway — idle alternative, hi, shy */
#character { animation: sway 1.6s ease-in-out infinite alternate; }
@keyframes sway { from { transform: rotate(-2deg); } to { transform: rotate(2deg); } }

/* hop — happy, love (squash on the ground, stretch in the air) */
#character { animation: hop .72s cubic-bezier(.45,0,.55,1) infinite alternate; }
@keyframes hop { from { transform: translateY(0) scale(1.04,.96); } to { transform: translateY(-14px) scale(.98,1.03); } }

/* bob — loading */
#character { animation: bob .9s ease-in-out infinite alternate; }
@keyframes bob { from { transform: translateY(0); } to { transform: translateY(-8px); } }

/* droop — error, sad */
#character { animation: droop 1.8s ease-in-out infinite alternate; }
@keyframes droop { from { transform: translateY(0) scale(1,1); } to { transform: translateY(6px) scale(1.03,.97); } }

/* shiver — cry, cold, scared */
#character { animation: shiver .18s ease-in-out infinite alternate; }
@keyframes shiver { from { transform: translateX(-2px); } to { transform: translateX(2px); } }

/* nod — yes, ok (one-shot loop, pivot at the ground) */
#character { animation: nod 1.4s ease-in-out infinite; }
@keyframes nod { 0%, 100% { transform: rotate(0); } 30% { transform: rotate(4deg); } 60% { transform: rotate(-2deg); } }

/* shake — no, angry */
#character { animation: shake 1.2s ease-in-out infinite; }
@keyframes shake { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-8px); } 40% { transform: translateX(8px); } 60% { transform: translateX(-6px); } 80% { transform: translateX(6px); } }

/* pop — shocked, surprise */
#character { animation: pop 1.6s ease-out infinite; }
@keyframes pop { 0%, 100% { transform: scale(1); } 12% { transform: scale(1.08,1.1); } 24% { transform: scale(1); } }

/* jiggle — laugh */
#character { animation: jiggle .16s ease-in-out infinite alternate; }
@keyframes jiggle { from { transform: scaleY(.97) scaleX(1.02); } to { transform: scaleY(1.03) scaleX(.99); } }

/* tilt — wave substitute for characters without limbs (ghost, cloud, heads) */
#body { transform-origin: 50% 100%; animation: tilt .5s ease-in-out infinite alternate; }
@keyframes tilt { from { transform: rotate(-6deg); } to { transform: rotate(6deg); } }

/* bounce-big — celebrate */
#character { animation: bounce .56s cubic-bezier(.45,0,.55,1) infinite alternate; }
@keyframes bounce { from { transform: translateY(0) scale(1.06,.94); } to { transform: translateY(-26px) scale(.96,1.05); } }
```

## Part motions

```css
/* blink — on both eyes, always (free) */
#eye-l, #eye-r { animation: blink 4.2s ease-in-out infinite; }
#eye-r { animation-delay: .06s; }
@keyframes blink { 0%, 92%, 100% { transform: scaleY(1); } 95% { transform: scaleY(.08); } }
/* blink does nothing visible on closed-eye shapes; omit it there */

/* look — thinking, shy (shy: translate(-6px,4px)) */
#eyes { animation: look 3s ease-in-out infinite alternate; }
@keyframes look { from { transform: translate(0,0); } to { transform: translate(6px,-5px); } }

/* wave — hi, bye. Right limb authored pointing left→right; pivot at the shoulder.
   Include the plate copy so a sticker's white edge follows the limb. */
#limb-r, #plate-limb-r { transform-box: fill-box; transform-origin: 12% 50%; animation: wave .42s ease-in-out infinite alternate; }
@keyframes wave { from { transform: rotate(-70deg); } to { transform: rotate(-110deg); } }
/* left limb: transform-origin: 88% 50%; rotate(70deg) → rotate(110deg) */

/* twitch — ears (apply to #feature > *) */
#feature > * { transform-box: fill-box; transform-origin: 50% 100%; animation: twitch 2.6s ease-in-out infinite; }
@keyframes twitch { 0%, 80%, 100% { transform: rotate(0); } 88% { transform: rotate(-8deg); } 94% { transform: rotate(4deg); } }

/* talk — mouth open/close (use with `open` mouth) */
#mouth { transform-origin: 50% 0%; animation: talk .32s ease-in-out infinite alternate; }
@keyframes talk { from { transform: scaleY(.35); } to { transform: scaleY(1); } }
```

## Fx overlays (`#fx` children)

```css
/* dots — thinking (3 circles) */
.dot { animation: dots 1.8s ease-in-out infinite; }
.dot:nth-child(2) { animation-delay: .3s; }  .dot:nth-child(3) { animation-delay: .6s; }
@keyframes dots { 0%, 20% { opacity: 0; } 40%, 70% { opacity: 1; } 100% { opacity: 0; } }

/* pulse — loading dots (3 circles at y 490) */
.dot { transform-origin: 50% 50%; animation: pulse 1.2s ease-in-out infinite; }
.dot:nth-child(2) { animation-delay: .2s; }  .dot:nth-child(3) { animation-delay: .4s; }
@keyframes pulse { 0%, 100% { transform: scale(.55); opacity: .45; } 50% { transform: scale(1); opacity: 1; } }

/* sweat — error, awkward (drop falls and fades) */
.drop { animation: sweat 1.8s ease-in infinite; }
@keyframes sweat { 0% { transform: translateY(0); opacity: 0; } 20% { opacity: 1; } 100% { transform: translateY(46px); opacity: 0; } }

/* zzz — sleep (3 copies of the z path) */
.z { animation: zzz 3s ease-out infinite; opacity: 0; }
.z:nth-child(2) { animation-delay: 1s; }  .z:nth-child(3) { animation-delay: 2s; }
@keyframes zzz { 0% { transform: translate(0,0) scale(.6); opacity: 0; } 25% { opacity: 1; } 100% { transform: translate(26px,-56px) scale(1.1); opacity: 0; } }

/* rise — love hearts (3 copies) */
.heart { animation: rise 2.4s ease-out infinite; opacity: 0; }
.heart:nth-child(2) { animation-delay: .8s; }  .heart:nth-child(3) { animation-delay: 1.6s; }
@keyframes rise { 0% { transform: translate(0,0) scale(.5); opacity: 0; } 25% { opacity: 1; } 100% { transform: translate(18px,-70px) scale(1.1); opacity: 0; } }

/* fall — tears (2 ellipses) */
.tear { animation: fall 1.1s ease-in infinite; }
.tear:nth-child(2) { animation-delay: .55s; }
@keyframes fall { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: 1; } 100% { transform: translateY(60px); opacity: 0; } }

/* confetti — celebrate (6 small shapes) */
.cf { animation: confetti 1.6s ease-in infinite; }
.cf:nth-child(2n) { animation-delay: .4s; }  .cf:nth-child(3n) { animation-delay: .8s; }
@keyframes confetti { 0% { transform: translateY(-30px) rotate(0); opacity: 0; } 15% { opacity: 1; } 100% { transform: translateY(90px) rotate(140deg); opacity: 0; } }

/* twinkle — sparkles, question/bang props */
.sp { transform-origin: 50% 50%; animation: twinkle 1.6s ease-in-out infinite; }
@keyframes twinkle { 0%, 100% { transform: scale(.7); opacity: .4; } 50% { transform: scale(1.1); opacity: 1; } }
```

Reduced-motion note: overlays that rest at `opacity: 0` should add
`@media (prefers-reduced-motion: reduce) { .z, .heart, .dot, .cf { opacity: 1; } }` so the
still frame still shows the prop.

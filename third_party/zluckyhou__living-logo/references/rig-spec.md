# Rig spec — the one structure every living-logo file shares

Every output (mark, state, sticker) is a **self-contained SVG**: one `<style>` block with CSS
keyframes, no scripts, no fonts, no external references. It plays anywhere an SVG renders:
`<img>`, `<object>`, inline HTML, GitHub READMEs, Notion, most design tools.

## Canvas

```
viewBox="0 0 512 512"     always square, always 512 user units
stage safe box           x 56–456, y 56–456   (character lives here)
character baseline       bottom of the body at y ≈ 456–458
character width          280–340 units for a head/blob body
```

## Slots (ids are part of the contract)

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"
     role="img" aria-label="<Name> — <state>"
     style="--c1:#C9D6E3;--c2:#2B2F3A;--c3:#2F6B5E">
  <style> …tokens, transform-box scoping, keyframes, reduced-motion guard… </style>
  <rect id="bg" …/>                    <!-- marks only: solid var(--c3) -->
  <g id="stage" transform="…">          <!-- centres the whole rig; never crops it -->
    <g id="character" class="rig">      <!-- the state's personality (breathe / hop / sway) -->

      <mask id="holes">                 <!-- THE FACE. The eyes are holes, not shapes. -->
        <rect width="512" height="512" fill="#fff"/>
        <g id="eyes">                   <!-- perspective lives here -->
          <g id="eye-l"><… class="lens"/></g>   <!-- g = 3D orbit, .lens = foreshorten + blink -->
          <g id="eye-r"><… class="lens"/></g>
        </g>
      </mask>

      <g id="tilt">                     <!-- head roll, ±2–3° -->
        <g id="squash">                 <!-- counter-phase vertical squash, ≤1% -->
          <g id="plate">…</g>           <!-- stickers only: die-cut backing, never punched -->
          <g id="mass" mask="url(#holes)">   <!-- everything the eyes punch through -->
            <g id="limbs">…</g>         <!-- optional: arms, flippers, wings (behind body) -->
            <g id="body">…</g>          <!-- 1 primitive (cloud body: 3) -->
            <g id="feature">…</g>       <!-- optional: ears, horns, antenna, leaves, crest -->
          </g>
          <g id="mouth">…</g>           <!-- STICKERS ONLY -->
          <g id="cheeks">…</g>          <!-- stickers only -->
          <g id="brows">…</g>           <!-- stickers only -->
        </g>
      </g>
    </g>
  </g>
  <g id="fx" class="fx">…</g>           <!-- optional overlays: dots, zzz, hearts, tears, confetti -->
</svg>
```

Required ids: `character`, `mass`, `body`, `eye-l`, `eye-r`; `tilt` and `squash` are required
for anything that moves. Everything else is optional, but when a slot exists it uses the id
above so motion presets and the validator can find it.

**The eyes are holes.** They live inside `<mask id="holes">` as black shapes on a white field,
and `#mass` carries `mask="url(#holes)"`. Drawing an eye as a filled shape on top of the body
is a FAIL: a filled eye has to guess a colour, and it guesses wrong the moment the file is
shown on a background other than the one it was authored against. A hole is always right.

Draw order inside `#mass`: limbs → body → feature. Features that sit *behind* the head (round
ears, tall ears, leaves) go before `#body`; features on the head (crest, antenna) go after it.
Either way keep the id `feature`. The plate sits outside `#mass` so the holes reveal it.

## Tokens — exactly three semantic colors (+ one backing token)

```
--c1  character base color       (body, limbs, features) — saturated; it carries the identity
--c2  sticker ink                (mouth, brows, cheeks at 22% opacity) — STICKERS ONLY
--c3  the ground                 (mark background; fx on transparent files)
--plate  optional, non-semantic  (die-cut backing behind transparent stickers)
```

The eyes take no token at all — they are holes, so what shows through them is whatever the
file sits on: `--c3` on the mark, the plate on a sticker, the host page on a transparent
state. That is why one ratio, `--c1` on `--c3`, decides whether both the silhouette and the
face read.

Bands, contrast minimums and the transparent-surface rule live in `color-system.md`.

- Declare them as an **inline `style` attribute on the root `<svg>`** (not on `:root` — that
  leaks when the SVG is inlined next to other SVGs).
- Every `fill`/`stroke` references a token: `fill="var(--c1)"`. No literal colors below the root.
- Incidental tonal variants inside a family are allowed (`opacity=".25"` on cheeks), new hues
  are not. Need a fourth color? Ask the user; the default answer is no.
- Choose `--c1` from the subject and the product's personality and keep it saturated; choose
  `--c3` as a near-white tint of the same hue. A pale body on a mid-dark ground — the inverse
  of this — is what makes a mark look flat and washed out.

## Composition modes

### `stage` — states and stickers (transparent background)
Rig authored at its natural position: centered, baseline ≈ 456, inside the safe box. No `#bg`,
no `#stage`. Overlays (`#fx`) may use the margins (thought dots top-right, zzz top-right,
loading dots at y ≈ 478).

### `mark` — the logo (solid background, whole silhouette, centred)
Same rig, wrapped:

```svg
<rect id="bg" width="512" height="512" fill="var(--c3)"/>
<g id="stage" transform="translate(tx ty) scale(s)">
```

`s`, `tx`, `ty` are **derived from the rig, never guessed** (`compose.py` does this;
by hand, follow the same steps):

1. `s = min(400 / rig width, 400 / rig height)` — the *whole* rig, features included, fits
   inside a 400-unit box, leaving a 56-unit margin all round. `--full` widens that to 452.
2. `tx = (512 − rig width × s) / 2 − rig_x0 × s`
3. `ty = (512 − rig height × s) / 2 − rig_y0 × s`

That is the entire rule: contain, then centre. **Nothing is ever cropped**, and there is no
rounded-rect container — the mark is the silhouette floating on a plain ground. A cropped
silhouette reads as a tile rather than as a character, and cropping is doubly wrong here
because the silhouette *is* the identity: crop a rabbit and you keep the ears and lose the
rabbit. Tall features (rabbit ears, antennae, leaves) therefore lower `s` on their own.

When a feature pushes the rig above the canvas top in stage composition, wrap the rig
content in `<g class="fit" transform="translate(256 456) scale(k) translate(-256 -456)">`
with `k = (456 − 12) / (456 − rig_y0)` — it shrinks about the baseline so nothing is cut.

The mark keeps the idle motion (head turn + breathe + blink). A static variant is just the same file
with the `<style>` animation lines removed — do that only if the user asks for a static file.

## CSS technical rules (learned the hard way)

0. **Two animations on one element do not compose — the later one wins outright.** This is
   the rule that shapes the whole rig. Anything that must move together shares one keyframe
   track (the blink is folded into `.lens` alongside its foreshortening); anything that must
   move independently gets its own element. Hence five layers: `#character` (personality),
   `#tilt` (roll), `#squash` (squash), `#eye-l`/`#eye-r` (orbit), `.lens` (foreshorten+blink).
   Give them coprime periods — 9 / 15.3 / 9.9 s — so the combination does not visibly repeat.

0b. **Never sample a smooth curve into many keyframes.** CSS applies its timing function to
   *every segment*, so a 13-stop sampled arc with `ease-in-out` brakes to a full stop 13 times
   a cycle — that is what "choppy" looks like. Either use `linear` between dense samples, or
   better, express the motion as something the browser can interpolate itself. The head turn
   is a real `rotateY` for exactly this reason: three keyframes, continuous by construction.

1. **Scope `transform-box: fill-box` to animated elements only.**
   ```css
   #character, #mouth, #limb-l, #limb-r, .fx, .fx * { transform-box: fill-box; }
   #eye-l, #eye-r { transform-box: view-box; }   /* they orbit the head axis, not their own */
   .pose, .fit { transform-box: view-box; }
   ```
   A wildcard like `.rig * { transform-box: fill-box }` silently changes the pivot of every
   **attribute** transform (`transform="rotate(-34 104 404)"`) and flings static parts off
   the canvas. The validator warns about it.
2. **Static poses live on a wrapper `<g class="pose" transform="…">`;** the animated element
   inside has no `transform` attribute (CSS `transform` would override it).
3. **Set `transform-origin` per slot:** `#character` → `50% 100%` (grows from the ground),
   `#tilt` → `50% 50%`, `#squash` → `50% 100%`, `.lens` → `50% 50%`, a waving limb → the
   shoulder end (`12% 50%` for a right limb authored pointing left-to-right, `88% 50%` for a
   left one), fx → `50% 50%`. `#eye-l`/`#eye-r` are the exception: their origin is the head's
   **vertical axis** in view-box units, because they orbit it.

3b. **The head turn, in full.** Each lens sits at `T0 = 26°` from the front on a cylinder of
   radius `R = gap / sin T0`, where `gap` is half the eye spacing. Yawing the head by φ:
   ```css
   #eyes            { perspective: 1700px; }
   #eye-l, #eye-r   { transform-origin: <cx>px <cy>px;   /* the head axis */
                      transform: translateZ(R·cos T0);
                      animation: yaw 9s ease-in-out infinite; }
   @keyframes yaw   { 0%,100% { transform: rotateY(−28deg) translateZ(R·cos T0); }
                      50%     { transform: rotateY( 28deg) translateZ(R·cos T0); } }
   ```
   That gives `x = R·sin(T0 ± φ)` for free. The per-eye foreshortening `cos(T0 ± φ)` is a
   plain 2-D `scaleX` on `.lens` — three keyframes at the turning points, where `ease-in-out`
   is *correct* because the motion genuinely reverses there.

   Two properties are load-bearing, do not lose them when editing:
   - the orbit is **identity in x at φ = 0**, so an engine that flattens SVG 3D degrades to a
     correct static face rather than collapsing both eyes onto the axis;
   - `translateZ` magnifies by a constant `1700/(1700 − R·cos T0)`, so the drawn gap and lens
     size are **pre-divided** by it and the resting pose renders exactly as specified.

   Chromium and WebKit render the 3D; a flattening engine gets the static fallback. Do not
   nest two `rotateY`s hoping they compose — SVG children are flattened, and the pair
   collapses into a single symmetric squash. Measured, not assumed.
4. **Always include the reduced-motion guard:**
   ```css
   @media (prefers-reduced-motion: reduce) { .rig, .rig *, .fx, .fx * { animation: none !important; } }
   ```
   The mask lives inside `.rig`, so the lenses are covered by that selector — keep it there.
   Fx that fade in (opacity 0 at rest) should also set `opacity: 1` inside the guard, or they
   vanish for reduced-motion users.
5. **No `<text>`, no fonts, no `<image>`, no `<script>`, no `url(http…)`.** Draw glyph-like props
   (`?`, `!`, `z`) as stroked paths with round caps.
5b. **Plate copies of animated limbs animate too.** The plate's limb copies keep ids
   `plate-limb-l` / `plate-limb-r`; the `wave` preset targets `#limb-r, #plate-limb-r` so the
   white edge follows the flipper instead of leaving a ghost at rest.
6. **Keep each file under ~20 KB** (the validator warns at 24 KB, fails at 40 KB). A complete
   rig is typically 1.5–3 KB.
7. **Embedding:** several characters on one page → `<img src>` or `<object>` (ids stay private).
   Inline only one rig per page, or prefix every id. GitHub READMEs: `<img src="states/idle.svg">`
   plays the CSS animation; `<picture>` + `prefers-color-scheme` can swap palettes.

## File layout and manifest

```
<name>/
├── manifest.json
├── character/
│   ├── mark.svg              whole silhouette centred on solid --c3
│   └── mark-static.svg       only if requested
├── states/
│   ├── idle.svg  happy.svg  thinking.svg  error.svg  sleep.svg  loading.svg
├── stickers/
│   ├── 01-hi.svg … 16-awkward.svg
│   └── export/<platform>/…   only when export tooling ran
└── preview.html              wall of everything above
```

`manifest.json` is executable: `python3 scripts/compose.py --manifest manifest.json --out-dir <name>/`
regenerates every file from it. Keep it small:

```json
{
  "name": "Pip",
  "subject": "seal",
  "direction": "calm helper — round, slow, reassuring",
  "rationale": "a seal suits a finance app: patient, buoyant, never frantic",
  "tokens": { "c1": "#1084FE", "c2": "#0E2138", "c3": "#EDF3FB" },
  "rig": { "body": "egg", "feature": "none", "limbs": "flippers", "eyes": "bar", "visor": false },
  "mark": { "full": false },
  "states": ["idle", "happy", "thinking", "error", "sleep", "loading"],
  "stickers": ["01-hi", "02-ok", "03-yes", "04-no", "05-love", "06-laugh", "07-cry", "08-angry",
               "09-shock", "10-shy", "11-sleepy", "12-thinking", "13-celebrate", "14-bye", "15-question", "16-awkward"],
  "sticker_plate": "#FFFFFF",
  "fx_on_c3": false
}
```

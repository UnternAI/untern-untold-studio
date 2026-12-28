# States — six loops every product needs

A state is the same rig with a different lens pose, a root preset, and its own tuning of the
head turn. Output each as `states/<state>.svg` in **stage** composition (transparent
background). **States are mouthless** — the two lenses carry the whole expression. All six
together take ~16 KB.

The head turn is what distinguishes a state that is *waiting* from one that is *working*:
`thinking` scans widely and quickly, `error` barely moves, `sleep` and `offline` hold still
altogether. Amplitude and period do more expressive work here than the face pose does.

| state | use it for | lens | head turn | root motion | part motion | fx |
|---|---|---|---|---|---|---|
| `idle` | hero spot, README, avatar | `bar` | ±28° / 9s | `breathe` | `twitch?` | — |
| `happy` | success, onboarding done, streak | `up` | ±18° / 4.2s | `hop` | — | — |
| `thinking` | AI is working, search, sync | `bar` | ±40° / 3.4s | `breathe` 3.8s | — | `dots` |
| `error` | 404, failed request | `down` | ±8° / 6s | `droop` | — | `drop` |
| `sleep` | inactive, paused, night mode | `shut` | — | `breathe` 4.6s | — | `zzz` |
| `loading` | spinners, skeleton screens | `bar-nod` | ±34° / 2.2s | `bob` | — | `loading-dots` |

Optional extras when the product asks for them (same recipe style):

| state | lens | head turn | root motion | part motion | fx |
|---|---|---|---|---|---|
| `empty` | `big` | ±22° / 5s | `sway` | — | `question` |
| `celebrate` | `up` | ±16° / 2.6s | `bounce` | — | `confetti` |
| `listening` | `big` | ±34° / 5.4s | `breathe` 2.4s | `twitch?` | — |
| `offline` | `shut` | — | `droop` 2.4s | — | — |

## Generating states

```
python3 scripts/compose.py --manifest manifest.json --out-dir <name>/          # all listed states
python3 scripts/compose.py --body egg --limbs flippers --palette calm --name Pip \
    --kind state --state thinking --out states/thinking.svg                   # one state
python3 scripts/compose.py … --kind state --state thinking --fx-on-c3          # fx in --c2 for c3 surfaces
```

## Recipe for a new state

1. Start from `idle.svg`. Keep the rig identical — only the face slots and the `<style>` change.
2. Swap eyes/mouth parts from `parts-library.md`. One change of face shape says more than
   three extra motions.
3. Pick one root motion from `motion-presets.md`; add at most one part motion and one fx.
4. Keep overlays inside the top-right margin (x 370–470, y 80–180) or under the character
   (y ≈ 478) so they never cover the face. Fx use `--c3`; on a `--c3` surface use `--c2`.
5. Run `scripts/validate.py states/` if Python is available; otherwise check by eye:
   three colors, 3–7 primitives, reduced-motion guard, nothing outside the 512 canvas.

## Using states in a product

```html
<!-- website / app: just an image -->
<img src="states/thinking.svg" alt="Thinking…" width="96" height="96">

<!-- swap by state in JS: change the src; browsers restart the loop -->
<img id="mascot" src="states/idle.svg">
<script>mascot.src = `states/${state}.svg`;</script>

<!-- GitHub README (CSS animation plays inside <img>) -->
<p align="center"><img src="states/idle.svg" width="160" alt="Pip"></p>
```

The SVGs are also valid React/Vue assets; bundlers treat them as static files. Never inline
two rigs on the same page without prefixing ids.

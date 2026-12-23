# Site studio (working name)

Not started as a product yet: a plan is waiting for the owner. What is here are two small parts that already work.

- `tools/shoot.mjs`: pictures of a page at the same moments on phone and desktop. Needs Node 22 and an installed Chrome, no packages, no open port.
- `kit/`: scroll, motion and three.js stage helpers for a page.

```bash
node tools/shoot.mjs <folder or address> --sizes 375,430,1440 --out shots
```

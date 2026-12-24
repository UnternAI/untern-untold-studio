# Same rules and tools for every contestant

`<studio>` is the folder of this repo. Whoever starts a run replaces it with the full path.

**Folder.** Build only inside the work folder you were given. The finished site is `site/index.html` with its own files beside it. It must open from a plain static server, with relative paths, no build step needed to view it, and no request to any other host while it runs. Do not read or write any other project on this machine.

**Pictures of your page.** Look at the page as often as you like:
```
<studio>/tools/look.sh <work folder>/site --sizes 375,430,1440 --stops 10 --out <work folder>/shots/<name>
```
It opens the page in Chrome and writes one contact sheet per size (`sheet-375.jpg` and so on) and prints page errors. Add `--each` for single full-size pictures, `--from 0.2 --to 0.4` for one part of the page. The machine is shared: use only this command for a browser, one call at a time. It may wait a few minutes for its turn; set a timeout of 600000 ms.

**On the shelf.** three.js r188 (MIT), minified ES module: `<studio>/shelf/three/three.min.js`. Copy it if you want it. Open fonts: `npm pack @fontsource/<name>` in your work folder, then copy the woff2 files. Node 22 and Python 3 are installed. ffmpeg and Playwright are not.

**Assets.** Your own drawing, code and sound, or openly licensed files from official sources (CC0, public domain, CC BY, CC BY-SA, OFL, MIT). List each in `site/credits.txt` with address, author and licence. No paid service, no account, no image generation service, no logos of real companies.

**Truth.** Facts about the person or shop come only from the reference. General facts about the subject may be added if you opened the source and list it in `credits.txt`. Never invent customers, reviews, prices or results. The reference is a sample with an invented person or shop: say so once, small, on the page. Write in the language of the reference.

**Limits.** At most two agents work at the same moment, you included if you are working. No commits, no publishing, no servers left running. Stop within 90 minutes.

**Finish** with a short report: what you made, what you checked in pictures, what is weak.

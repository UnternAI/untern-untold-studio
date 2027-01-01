# Phones first

The tall picture is its own composition. Compose at 375 px, then 430, then 1440. The numbers are shares of the screen height at 375 × 812, measured on the pictures of the first run with the packs.

**Decide for every stop, in this order**

1. **Who is this picture about?** One actor, shown whole or as the part that acts. It fills at least a third of the height: the pictures that worked had 35% and more, the one nobody could read had 7%. A long, low actor is alone and fills at least half the width.
2. **How close?** Set the camera by the height of the actor, not by the width of the set: a set that has to fit into 375 px makes everybody small. Actors of different size get different cameras.
3. **What happens to a wide thing?** It turns, goes into the depth, passes one after another, or stands in two rows: eight in a row became two rows of four and lost nothing. The edge may cut the end of a long body. The head, and whoever acts, stay whole.
4. **Whose face?** One to three people near and in the light, the others smaller behind them. A face that carries the scene is about 90 px high; at 67 px it was judged too small.
5. **Where does the ground run?** The horizon, the floor or the table edge lies just under the actor, and the words begin just under that: at most 15% between actor and words. In the weak pictures it was 28%, and that part of the screen was empty.
6. **Where are the words?** In the lowest quarter, near the thumb. On the first and the last screen the name or the action may stand above the actor. The top 7% belongs to the fixed buttons, so no face goes there.

Then look at `sheet-375.jpg` with the words covered: at every stop you can say who acts and what they do. Look once at 375 × 667 too: the actor keeps its size, the empty parts give way.

**Always**

- Body text 16 px or more, labels 13 or more, contrast 4.5 to 1 against the pixels really behind it. When the picture moves under the words, give the words their own quiet ground: a soft dark or light rise from the edge, part of the light of the scene, not a box.
- Text never lies over text, a face, or the thing it speaks about. Nothing is drawn over text.
- Touch targets 44 px. No meaning that needs a mouse. A tap on an empty place may answer softly; it never surprises.
- Use `svh` and `lvh` on purpose: the browser bar comes and goes. Respect the safe areas.
- Measure that contrast in every format, and in the shorter window that is left while the browser shows its bars: `node tools/untold.mjs check <site> --sizes 375x667,375,430,1440`.
- The first screen loads in about one megabyte. The rest follows in the order in which the reader meets it ([`smooth.md`](smooth.md)).

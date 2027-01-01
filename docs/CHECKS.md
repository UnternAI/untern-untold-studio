# The fixed checks

`untold check <site>` opens the page at 375, 430 and 1440 px, stops where the story stops, and measures. No model is involved: the same page gives the same answer. It runs before anybody judges taste.

It cannot see whether a page is good. A page with nothing to fix can still be dull.

## Must be fixed

| Check | Measured | Why | Usual cure |
|---|---|---|---|
| body text under 16 px | size on the screen, after every scale | phones are read at arm's length | set 16 px at 375, not a share of the width |
| label under 13 px | the same for short words | | drop the label, or let it be 13 px |
| contrast too low | the text colour against the pixels really behind it, with the text hidden | a picture moves under the words | a soft rise of the ground colour behind the text, part of the light, not a box |
| text covered | what lies on top at three points of each line | a canvas or a button slid over it | order of layers, or move the thing |
| text over text | two lines that share half their height | two scenes fade at the same time | let one be gone before the next comes |
| text cut at the side | paragraphs beyond the edge | | wrap; no fixed widths |
| wider than the screen | the page scrolls sideways | one wide element is enough | find it at 375 px, clip its scene |
| too small to tap | links and buttons under 24 px | a thumb needs 44; 24 is the floor where we stop you | padding, not larger letters |
| not made for phones | the viewport line is missing | the browser pretends to be a desktop | `<meta name="viewport" content="width=device-width">` |
| pictures without alt | images without the attribute | | say what matters, or `alt=""` for decoration |
| page errors | errors and rejected promises | a scene that dies is often still, not broken | read the first one first |
| asks another host | any request that leaves the site | privacy, and a page that breaks when others do | copy the file into the site, with its licence |
| empty ending | the last picture is one flat colour | the most common fault of scroll pages | the last scene stays |
| moves although the reader asked for less motion | pictures some moments apart with reduced motion on | it makes some people ill | draw the finished picture of each stop |
| number not in the fact sheet | every number in the text, with `--facts` | invented numbers look like all others | correct it, or give it a source |
| credits.txt missing | the file | | one line for every asset, also your own |
| asset without credit | pictures, fonts, models and sounds without a line | | author, licence, address |

## Look at it

These have good exceptions, so they do not stop a release.

| Check | Measured | Often means |
|---|---|---|
| one h1 | number of main headings | the title is a picture |
| page data | language, title, description | the page shares badly |
| very long | more than 22 screens | a scene that repeats |
| scroll that changes nothing | two neighbouring stops look the same | dead way, or a hold that is too long |
| never rests | still drawing after five minutes without a touch | a loop without an end; it empties batteries |
| blank without scripts | the first screen with scripts off | words made by code |

## The stand and the gates

`untold stand` measures single assets: empty states, states that look the same, loops that jump, changes that change nothing, sheets with cut or empty cells, feet that leave the ground, sounds that are silent, too loud, late or end in a click.

`untold gate` compares fingerprints: pictures and checks carry one of the files they saw. If one letter changes afterwards, the release is closed.

`untold look <page> --press "<css selector>"` taps one control and pictures it before, just after, and some seconds later (`--wait`). A game built on `kit/game.mjs` can also be played by a list of inputs, in Node and on the page.

What no tool here can do yet: listen, notice that a page looks like the last one, or measure how long the page stands still under a finger. How to measure that by hand: [`studio/craft/smooth.md`](../studio/craft/smooth.md), "Prove it".

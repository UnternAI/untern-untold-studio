# Results

## Run 1, 24 December 2026

One fresh agent, 46 minutes, prompts at commit `59c4298`; the pictures of characters (`f22e93e`) arrived during the run. The pictures and the work folder are not in this repo.

**Chosen, without a hint:** boat (hero, 3D), post with bell (3D), the ferryman (jointed figure), the dog (jointed figure), the river (effect), the bells (sound).

| Expected before the run | Made |
|---|---|
| two bells that can be told apart | yes: the second is a fifth higher and dulled by distance. Measured, nobody has listened |
| the ferryman: plant, lean, walk back, pull out, walk forward; sit, stand up | walking the pole in a loop, sitting, rising, waiting, ringing in fog |
| the dog, lying and standing | sleeps, hears it, rises, rides along. "Stands up" looks like sitting |
| the boat with people, and upside down with planks of different ages | yes, and the planks change over 26 years |
| the river clear, in fog, in the dark | yes, and "two bells answer" as rings on the water for readers without sound |
| one light and one set of colours | yes, through a shared module the agent invented itself |

**Not passed yet.** No critic has judged the sheets. Open: the far ring in "two bells answer" cannot be seen at phone size, the still pictures for readers without 3D do not exist.

**What the run changed in the system**

| It got stuck on | Change |
|---|---|
| no place for shared light, ground and materials | `shared` in the list; the maker of the hero writes that module first |
| a jointed 3D figure was both `model` and `sprite` | route `character`, either way of building it |
| one-way changes such as standing up showed only one moment | `changes` on the stand, pictured from start to end |
| a bell stroke was over between two pictures | `moments` on the stand |
| nowhere to name the real example | field `example`, checked |
| who makes the still pictures, and when | the builder, from the finished scene, before the release |
| characters on a sheet were measured but not pictured | every action is pictured |
| half of the time for the hero, with six assets | the hero is first and gets the most; drop an asset rather than half-make all |
| asking a tool for help waited for the browser | usage is printed at once |

Not solved: on a machine shared with many other jobs one look costs 4 to 9 minutes. The agent wrote its own quick preview to get around it.

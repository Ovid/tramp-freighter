# Station models: notes

All 47 stations, with a shared kit and a local viewer. Stations 0 (Sol), 7 (Sirius), 32 (L 372-58), and 5 (Wolf 359) came first, as pilots. The sections about "the first four" were written then. The other 43 have their own sections at the end.
The guides are in `docs/stations/`. The renderer is in `src/features/station-3d/`, and the viewer here uses that same code. Its page runs without a build, so its import map finds what the renderer imports, and `cdp.mjs` serves those folders. Its numbers are in `STATION_3D_CONFIG`.

Run the commands from `scripts/stations/`. They need macOS, Node 22 or later (the scripts use its built-in `WebSocket`), Blender, Chrome, ImageMagick, and `cwebp`. The built models are in `public/stations/`, in git, so that deploying the game doesn't need Blender. Commit them after a rebuild. The pictures and temporary files are ignored by git.

## Commands

| Command                          | What it does                                                                                                                                                                                |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bash build.sh`                  | Deletes `public/stations`, then rebuilds the three tiles and all 47 stations, five at a time (`JOBS=n` changes that), and compares the ids                                                      |
| `node ids.mjs`                   | Compares the ids in the style guide's table with the build scripts, the models, the textures, and the viewer's list                                                                         |
| `node cdp.mjs 8790`              | Serves the viewer at `http://127.0.0.1:8790/?id=0`                                                                                                                                          |
| `node cdp.mjs 8790 --lan` | The same, for a phone on this network, and prints the address to open. Anyone on the network can open it while it runs |
| `node measure.mjs`               | Prints the size table, and fails if a download, a triangle count, or a station's texture size is over its limit. `--fps` adds frame times                                                   |
| `node check.mjs`                 | What turns, flicker, holes, brightness behind the panels, reduced motion, dragging, steps 1, 5, 6, and 7, failed loads, a lost WebGL context, what the server hands out, and console errors |
| `node switches.mjs`              | Proves that steps 2, 3, and 4 of the dropped effects change the picture                                                                                                                     |
| `node shots.mjs ROUND [id ...]`  | Five pictures per station, into `shots/ROUND/`                                                                                                                                              |
| `node contact.mjs ROUND opening` | One labelled sheet of a round's pictures, in id order. Also `black`, `sun`, and `phone`, and a list of ids                                                                                  |
| `node sheet.mjs`                 | `shots/contact-sheet.png`: model, painting, and portrait                                                                                                                                    |
| `bash one.sh ID ROUND`           | Rebuilds one station and takes its pictures                                                                                                                                                 |
| `bash all.sh`                    | All of the above, for the final evidence                                                                                                                                                    |

The viewer reads its address too: `?id=32&frame=phone&turn=180&t=3&calm=1`. `t` freezes the clock, and `bare=1` hides the panels.
`fresh=1` puts a new constant in every shader. Browsers and graphics drivers keep the shaders they have seen, so without it only the first visit ever shows a first visit's freeze.

## Opening without a freeze

`src/features/station-3d/prepare.js` compiles the shaders in the background, and nothing is drawn until they are ready. The line under the controls shows the frame rate, the longest freeze since the station was picked, the rejected shaders, and whether the browser can compile in the background at all.

With `fresh=1` on a Mac, the longest freeze is 83 ms at stations 0, 6, 45, and 78. Two things that weren't obvious:

- After each warm-up draw it waits for a GPU fence. Without that, the next question to the graphics process waits for the draw's pipelines, which blocked for 280 to 380 ms.
- The offscreen target has the real one's format and sample count, because drivers build a pipeline for each kind of target.

## How to add a station

1. Read its guide. Pick the unit (`unit_m`) so that the station is 10 to 20 units across.
2. Copy the nearest of the four scripts: 0 for a wheel, 7 for a cylinder, 32 for a rock or an interior, and 5 for a moon base.
3. Set `Station(...)`: star color, sun direction, lamp color, and the two views. `hang` tilts the axle from upright, `lean` turns it sideways, and `fill` is the share of the square's width. List in `nofit` anything that should not count toward the framing, such as traffic lamps and ground. A moon (`ground=True`) is seen from 5 degrees up in both frames, unless a view sets its own height with `el`.
4. Make each part once with `st.part`, and place it with `st.put(part, matrix, group)`. A group is whatever turns together. Docks stay in `still`.
5. Lit windows are `st.strip`, never modeled panes. Lamps are `st.lamp`, and `beacon=True` makes one pulse.
6. Mark small clutter `small=True`, so that step 5 of the dropped effects removes it.
7. Finish with `st.bake(...).save()`.
8. Add its id, name, distance, and character to `viewer/stations.json`. Every script reads that list, and the spin rates come from the style guide's table. Stations 45 and 50 look down into a hole, so `check.mjs` skips the sun check for them.
9. Run `one.sh`, look at all five pictures at full size, fix, and repeat.

### Viewer options that only some stations need

| Option                    | What it does                                                                | Used by                            |
| ------------------------- | --------------------------------------------------------------------------- | ---------------------------------- |
| `breathe=[period, depth]` | Glowing parts swell and fade                                                | 14, 33, 45, 48, 51, 56, 78, 82, 92 |
| `polar=[min, max]`        | How far the camera may tip on a moon                                        | 45, 50                             |
| `swing=degrees`           | How far the camera may turn each way, so that it can't pass through a cliff or a rail | 35, 45, 78, 82                     |
| `flare` in `star`         | `True` flares once a minute. `"steady"` is a small spot that stays          | 65, and 9 for the steady one       |
| `belt`                    | A thin band of dust across the sky                                          | 13, 49                             |
| `companion`               | A second star, or a list of them: `[azimuth, height, color, size]`          | the double stars                   |
| `air`                     | A sky instead of stars, with haze and two layers of cloud                   | 57                                 |
| `nocast`                  | Parts that cast no shadow, which saves triangles                            | several                            |
| `near=distance`           | Nothing closer to the camera is drawn. On a moon it is 3 unless this is set. A smaller value blurs depth, so thin parts may flicker | 45 |
| `swell=True` on a pool    | The pool of light swells and fades with `breathe` | 45 |
| `keep=True` on a pool     | Step 5 leaves this pool of light on                                         | 50, 78                             |

### Traps

- **Look at the back and the sun view, not only the opening.** Inside-out faces, hollow boulders, and floating lamps all showed up there first.
- **A skin with an open side is drawn from one side only.** From the other, it is a hole. Where that side can show, even through glass, set `double=True` for its material in `mats`. It adds no triangles. `check.mjs` looks for these holes, but not for gaps between parts.
- **Move a whole storey, not each part by its own height.** Station 5's lean first left the beacon floating beside its mast, and sank windows into walls.
- **Bend long things to a curved floor with `round_floor()`.** The villa at 32 first stood on one flat slab, and its ends were buried in the ground.
- **Color settings need `convertSRGBToLinear()`.** The viewer turns three.js's color management off, so a dark pane set as a plain hex color turned every window gray.
- **After a three.js upgrade, compare pictures from `shots.mjs` with the old ones.** `src/features/station-3d/station-materials.js` replaces lines inside three.js's own shaders, to keep the lamps' falloff and the ground's look. If three.js rewrites a line that `swap()` replaces, the viewer stops with an error. If it drops an `#include` that `surface()` replaces, nothing happens and no error appears.
- **Walk a lathe profile upward,** or pass `down=True`. Otherwise it is inside out.
- **Read the bake's count of covered window strips.** All of Sirius's sat just inside its end caps, and no picture showed that they were missing. Station 5 has one, pressed against the module behind it.
- **The bake stops with a named error when two faces share the same corners.** They would flicker.
- **The near plane must clear everything,** including parts outside the framing. It cut through Sirius's traffic lamps until it did.
- **Round parts cost the most stored triangles.** Store a 30 or 45 degree piece, and place it 12 or 8 times.

- **Two sets of axes.** Parts, group positions, and slides use the kit's axes, where the axle is Z. A view's `target`, and `pools`, use the viewer's: kit (x, y, z) is viewer (x, z, -y).
- **`aim(a, b)` stretches Z by the distance.** A move along Z after it is a fraction of the length, not units.
- **Only the first copy of a part gets baked shadows, and every copy wears them.** The build names a part whose first copy is much darker than the others: "every pane wears the shade of the first one". Set `part.plain = "scaled"`, which bakes the part alone, at the size of its first copy (`True` bakes it at scale 1). It misses prints that cover less than a quarter of the part, so look at the pictures too. The kit already does this for rods, blocks, girders, arms, rocks, banks, and tunnels. Shadows of sewn patches once showed on every panel of the balloon.
- **What slides leaves no baked shadow,** or its shadow would stay behind when it moves off.
- **Touching boxes with faces in one plane flicker, or stop the bake.** Make one shape with bands of color instead.
- **A lamp's color comes from its tint,** not from the part's colors.
- **A pool light inside a small room burns it white.** Stand it outside, and let the room glow by itself.
- **Node drops a WebSocket message over 4 MB,** so pictures come from Chrome as WebP, not PNG.

## What the kit was missing

The mockup's kit made one wheel. These had to be added:

- Interiors: land on the inside of a drum, glass strips, trees, terraces, a villa, and a lamp along the axle
- Rock: a sliced egg with craters, and smooth shading that doesn't depend on the triangle count
- Moon bases: ground out to a horizon, a pad, berms, domes, landers, cabins, catwalks, and sign panels with pools of colored light
- A rock tile and a dust tile, and light for rough ground
- Mirrors, a truss, and a frame between two bodies that turn opposite ways

The other 43 added, among others: wheel rims and hubs of any size, trusses between two points, nets, patches of old hull, disc wedges, sewn drums, machine arms, faceted crags, netted rubble, moon ground with boulders, landing pads, tunnels, and banks.

## Where a guide was wrong, silent, or couldn't be built as written

"What it says" is what the guide said when the station was built. The style guide's mirror and dark plate, and the camera sections of all four pages, now give the built versions.

| Guide       | What it says                                                                                       | What happened                                                                                           | What I did                                                                                                     |
| ----------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Style guide | Sun 4 degrees up                                                                                   | Under ordinary shading, flat ground at 4 degrees is almost black                                        | Rock and dust use the Lommel-Seeliger law, which is how real moons reflect light                               |
| Style guide | Dark plate and mirror roughness and metalness                                                      | The mirror came out black, because there is nothing for it to reflect, and dark plate blew out to white | Mirror: metalness 0.35, roughness 0.42. Dark plate: roughness 0.8. Highlights are capped                       |
| Style guide | Limits on drawn triangles                                                                          | It doesn't say whether shadows, sky, and glow count. They add 5,000 to 12,000                           | I counted everything. The table shows both numbers                                                             |
| Style guide | A sideways turn brings the sun into view on the phone, with the camera 10 degrees up and the sun 4 | The phone's crop cuts the sun off                                                                       | The phone's camera is 2 degrees up, and the station tips by the other 8, so the opening picture stays the same |
| Station 0   | Sun in view after "a little under half a turn"                                                     | 114 degrees, close to a third of a turn                                                                 | Kept the lighting, which suits the wheel                                                                       |
| Station 7   | Near ends point at Sirius                                                                          | The whole hull is then in shadow, because light only grazes it                                          | The axle is about 28 degrees off the star, and 36 on the phone                                                 |
| Station 7   | "A little over a third of a turn"                                                                  | 142 degrees, which agrees                                                                               | Nothing                                                                                                        |
| Station 7   | No distance between the cylinders, and no mirror angle                                             | Mirrors that turn with their cylinders would hit the other cylinder's mirrors if set wide               | 16 km between axles, and mirrors 15 degrees out                                                                |
| Station 7   | Hang 80 degrees, on a diagonal                                                                     | At 80 the near end tips up, which hides the land                                                        | Hang 100: the same angle from level, with the near end dipped                                                  |
| Station 32  | The villa is "tiny with distance", yet is the thing to remember                                    | At true size it is a few pixels on a phone                                                              | Enlarged 1.4 times, to 90 m, which the guide now gives                                                         |
| Station 32  | The window stays still while the drum turns                                                        | The drum's rim would slide past it at 47 m/s, and no airtight seal 1.4 km round holds at that speed     | The window turns with the drum, and only the dock's short seal slides. The guide now says so                   |
| Station 32  | Sun after "a little under half a turn"                                                             | 120 degrees, a third of a turn                                                                          | Kept                                                                                                           |
| Station 32  | No character lives there                                                                           | The contact sheet needs a portrait                                                                      | Used Tanaka                                                                                                    |
| Station 5   | Camera "looking up at the tower", and at least 5 degrees above the ground                          | A camera above the ground looks down                                                                    | It sits at 5 degrees, and the picture is shifted so that the tower rises above the horizon                     |
| Station 5   | Signs "glow against its dark side" when the sun is behind the tower                                | The signs face the opening camera, so from the far side we see their backs                              | Kept them facing the opening view. Their color still spills on the walls                                       |
| Station 5   | On the phone, "come closer and lose the outer landers"                                             | The tower and its mast already fill the frame's height, so coming closer cuts them off                  | The phone view keeps everything                                                                                |
| Station 32  | A slow device drops the reflection in the glass                                                    | It is a few shader steps, so dropping it saves nothing worth having                                     | Kept                                                                                                           |
| Station 5   | Sun after "about half a turn"                                                                      | 116 degrees, a third of a turn                                                                          | Kept                                                                                                           |

## What I would change in the guides before the other 43

1. **Say what the triangle limits count.** I suggest every pass, as here. Sirius has only 20 triangles to spare on the phone, so either raise that limit or let phones skip live shadows, which saves about 8,400.
2. **Give the sun as an angle** from the opening view, instead of "a little under half a turn". Three of the four phrases were wrong. Those three pages now give an angle, and nearly all the others still use a phrase.
3. **Replace the mirror and dark plate values** with the ones above. Done.
4. **State the shading for rock and dust.** All nine moon settlements and the rocks depend on it.
5. **Say which way the axle tips** as well as how far.
6. **Give the gap and clearance** wherever two parts turn past each other.
7. **Give a smallest size on the phone** for each thing to remember. A share of the frame's width would do.
8. **For moon settlements, choose:** signs that face the opening view, or signs that show against the sunset. One panel can't do both.
9. **Ask for a check against the guide's first paragraph, with the black shape beside it.** Station 5 went through several rounds without the lean its guide asks for. I caught it only by rereading the guide.
10. **Raise the dust tile's limit,** since it is at 47.6 of its 48, and the hull tile needs only 27. That also means raising the cap in `tiles()` in `kit.py`.

## Choices I made for you

- Windows are drawn by a shader on flat strips, so they add almost no triangles and don't shimmer when small.
- The dropped effects are switches only. The viewer never steps down by itself.
- The viewer needs WebGL. Showing the painting when WebGL is missing is left to the game.
- "Phone" means the 16:10 frame. Phone triangle counts are for the same model, because nothing is removed by default.
- The panels, names, and prices round the picture are stand-ins that copy the game's layout.
- Frosted skylights and lamps are dimmer than the guide's color, or they glare.

## What changed in each round

- **0:** draft: inside-out hub and spoke feet, comb-like ribs, burnt-out hull. Round 1: windows were a neon band, the sun was gray, and the phone cut off the wheel. Round 2: smoother shadows, and window rows on three decks. Round 5: windows had turned gray. Round 6 and final: warm again.
- **7:** round 1: black flanks, gray glass, neon land. Round 2: station filled half the width, and mirrors burnt out. Round 3: good. Round 4: glow round the lamps was boxy. Round 5: flickering lamps fixed, and triangles cut to fit the phone limit. Round 6 and final: no faults found.
- **32:** round 1: creased rock and pale terraces. Round 2: gap round the window, and villa lost. Round 3: angular rock, and window cut off on the phone. Round 4: smooth shading. Round 5: too smooth, like a potato. Round 6: soft craters. Round 7: stronger craters, but orange glints on the dark side. Final: glints cut to a faint few.
- **5:** round 1: black signs, and camera too high. Round 2: ground too bright toward the sun, and over the triangle limit. Round 3: dark blotches on the banks. Rounds 5 and 6: windows gray, then fixed. Round 7: the heap now leans, but parts came loose. Round 8: storeys move whole, with one broken pipe. Final: pipe fixed.

## Known weak spots

- The models have no ink outlines, so beside the paintings they look a little plainer and paler. Sol shows it most: its painting has stronger patches of color.
- At 32, a few small craters still catch faint light just past the edge of the dark side.
- At 32, the villa is hard to make out on the phone. Its lit windows and pale walls show, but not its shape.
- Once, station 0's files failed to load during a picture run. They were on disk and unchanged. I couldn't make it happen again in six tries or in the full runs since, and I don't know the cause. The local server now prints the real error instead of hiding it.
- Frame rates were measured only on one Mac (Apple M1 Max, MacBookPro18,2, macOS 27.3.1, Chrome 159, headless). They say nothing about phones or other laptops.

## The other 43: where I departed from a guide

These hold for many stations:

- **Folder.** The work is in `scripts/stations/`, not `scratch/station-models/`, because the pilots had already moved here, into git. `scratch/` is untouched.
- **Sun.** The guides give turns in words. Most suns come into view after 106 to 146 degrees, because the opening view needs light from the camera's side.
- **Phone size.** Several stations are smaller on the phone than their guides ask, or the "Drag to turn" hint and the frame's edges would cover them.
- **Window strips.** A few strips on some stations are covered by other parts. The build prints how many.

| Station            | What I did instead                                                                                                  | Why                                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| 4                  | The decks are straight, with no bow                                                                                 | The window strips fill a sunken band, and tilted ones would cut through its edges                     |
| 4                  | The tug is 19 m long, not 30                                                                                        | It has to fit its bay                                                                                 |
| 6                  | The stacks' shadows fall sideways, not across the town                                                              | The sun's direction follows the opening view                                                          |
| 12                 | The mirrors reach past the 500 m depth                                                                              | At that depth they hid behind the drum                                                                |
| 19                 | Moved and enlarged the bell and its door                                                                            | At true size they could not be seen                                                                   |
| 19, 64             | Procyon's light is weaker than the star table's (0.95, not 1.15), and the brown dwarf's is stronger (0.42, not 0.2) | The pale bell glared, and the dark bowl could not be seen                                             |
| 31                 | A longer axle                                                                                                       | The glass ball merged with the drum in the black shape                                                |
| 34                 | The still collar stands on three legs in front of the door                                                          | A collar straight on the hub would hide the vault door, which is the thing to remember                |
| 35                 | The lamps don't dim as a pod passes, and the pod moves at a steady speed                                            | The viewer has no such motion, and it would be for one station                                        |
| 35                 | The rail is about 750 m long, not 3.4 km, and its end shows against the sky                                         | At eight degrees, the far end of 3.4 km would stand on legs more than 450 m tall                      |
| 39                 | The lander stands to one side                                                                                       | It hid the row of silos                                                                               |
| 45                 | One step is always dimmer, and all the lamps swell together                                                         | The viewer has one swell for each station, not one for each lamp                                      |
| 48, 64, 105        | Their axles only roughly point at the star                                                                          | Exactly in line, the lit side can't be seen from the opening view                                     |
| 50                 | The road is one continuous spiral, not a wedge placed 12 times                                                      | A repeated wedge makes rings, not a spiral                                                            |
| 50                 | The crane is too big                                                                                                | At true size it is a few pixels                                                                       |
| 50                 | The lander and the haulers are about 37 m long                                                                      | At true size they are a few pixels                                                                    |
| 51                 | The lamp hangs at the lower right, not the left                                                                     | With the lamp at the left, the black shape matched 31's                                               |
| 56                 | The boom leaves toward the back, and can leave the frame                                                            | Toward the front it lay behind the right panel                                                        |
| 57                 | The clouds are drawn by the shader, not from a picture                                                              | It saves the download, and they can drift                                                             |
| 57                 | The whole station sways by turning about the vertical                                                               | The viewer's groups turn or slide. They don't rock                                                    |
| 57                 | A darker sky than the painting's                                                                                    | Bright sky behind the panels makes them hard to read                                                  |
| 65                 | Hang 94 degrees, not 65                                                                                             | The wheel then stands clear in front of the shield                                                    |
| 65                 | Three masts on the shield's rim, which the guide doesn't mention                                                    | Without them the black shape was a plain disc, like 32's                                              |
| 56, 73, 78, 82, 92 | 45 to 60 percent of the windows are dark, not three in four                                                         | They have so few windows that almost none would be lit                                                |
| 76                 | The spinning part is about 60 m deep, not 20                                                                        | Cabins 20 m across could hardly be seen, and they are the thing to remember                           |
| 78                 | The arch is one shape, not one rock placed several times                                                            | Its mouth has to open into a chamber, and one shape has no gaps between rocks                         |
| 78, 82             | The camera turns 80 and 78 degrees each way, not 120, and never goes inside the cave at 78                          | It stands so far back, to fit the arch or the cliff in, that a wider turn would pass through the rock |

### What step 5 leaves out

Step 5 hides things that are marked `small`, and turns off pools of light. It does nothing else, so these requests on the pages are not met:

- **Motion, changing light, and sky.** Nothing stops moving, fading, or flaring, and the dust band and the clouds stay. That covers 13, 45, 48, 49, 50, 53, 57, 63, 65, and 92.
- **Parts that would need a plainer version.** Hiding them would leave a hole or loose ends: the small wheels' roof glass at 1, the tints in the roof glass at 15, the netting at 76, the back of the cave at 78, and the bare frames at 91.
- **Detail that is part of a larger shape, or painted on it.** Only a second version of the shape could lose it: the seams on the mirror's back at 15, the lane lines at 16, the glints at 27, the plates over the cockpits at 46, the raised edges of the patches at 52, the facets on the rock's far end at 55, and the plates on the shield's back at 65.
- **Bracing inside a girder or a derrick.** A girder is copies of one bay, with its bracing in it, so the bracing stays at 4, 23, and 53.
- **The court's reflection at 31.** As with the glass at 32, it is a few shader steps, so dropping it saves nothing worth having.
- **"The far half" of something that turns.** At 12 and 16 no half stays far away, so the seams at 12 and both window bands at 16 stay.

## The other 43: what I fixed, and what is still weak

I looked at the opening, sun, phone, and black pictures of each. "Weak" is blank where I found nothing worth naming, which is not the same as perfect.

| Station | Fixed                                                                  | Still weak                                                             |
| ------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| 1       | Wheels moved apart and turned more side-on, triangles cut              | Its download is less than 1 KB under the limit                         |
| 4       | Smaller window panes, phone frame                                      | The dock covers one module in the black shape                          |
| 6       | Closer view, thinner jet, brighter brass                               |                                                                        |
| 9       | Bigger, brighter pods                                                  |                                                                        |
| 11      | Phone crop, brighter green skylight                                    |                                                                        |
| 12      | A gray patch made bluer                                                |                                                                        |
| 13      | Phone teeth, gap at the hub, dust band                                 |                                                                        |
| 14      | Bigger and paler ribs, open underneath, docks at the near end          | The hull reads as a cage before it reads as a ship                     |
| 15      | Mirror is silver, not wood, and fits the phone                         | The mirror is still a warm gray                                        |
| 16      | The shabby drum looks shabbier, phone frame                            |                                                                        |
| 19      | Door placed properly, bell turned, less glare                          | The black shape is two plain lumps                                     |
| 23      | Black outer floors, second star in the frame                           |                                                                        |
| 27      | The second wafer's grid and bite can be seen                           | The bite is lost in the black shape                                    |
| 31      | Less glow, ball clear of the drum                                      | On the phone the ball stands in front of the glass, and is hard to see |
| 33      | Hull shape, warm light in the cabins, phone frame                      |                                                                        |
| 34      | Vault door turned to us, lighter, triangles cut                        |                                                                        |
| 35      | Rail climbs past the horizon, hoops the right way up, triangles cut    |                                                                        |
| 36      | Decks stepped, darker plate                                            |                                                                        |
| 39      | Lander moved off the row, flicker, triangles cut                       |                                                                        |
| 42      | Softer pink, phone frame                                               |                                                                        |
| 45      | Less green light, lift shaft out of the rock                           | From the side, the steps are out of sight                              |
| 46      | Phone frame, spokes joined to their feet                               |                                                                        |
| 48      | Redder blades, sun on their lit side, darker drum                      | From the front, the drum hides some blades                             |
| 49      | Cuffs joined, veins dimmed, download size, phone frame                 | 8 triangles under the phone limit                                      |
| 50      | Triangles cut, less glare on the floor, warmer road                    | The turns nearly read as separate rings                                |
| 51      | Lamp less burnt out, phone frame, faces the right way out, new outline | The lamp is still a white disc                                         |
| 52      | Far less glow, net straps clear of the skin                            |                                                                        |
| 53      | Triangles cut, ships visible between the rails, phone angle            |                                                                        |
| 55      | Ridges thinner and uneven, blacker rock                                |                                                                        |
| 56      | Boom at the back, bigger petals, triangles cut, sun height             | The bite is filled in by the tanks behind it in the black shape        |
| 57      | Darker sky, clean panels, pear shape                                   | Its hanging hoses are cut off on the phone                             |
| 63      | Phone crop                                                             |                                                                        |
| 64      | Red gleam, darker, phone frame, two white lamps on the rim             | The small drum is hard to find                                         |
| 65      | Darker back, wheel further forward, more contrast, new outline         | The masts are cut off on the phone                                     |
| 67      | Fits the frame, duller paint                                           |                                                                        |
| 73      | Lander, a path of stakes, and the fallen window strip                  | The lander is mostly under the hint on the phone                       |
| 75      | Shadow marks, phone frame, triangles cut                               |                                                                        |
| 76      | Rougher rocks, net, brighter cabins                                    |                                                                        |
| 78      | Walls the right way out, back of the cave closed                       | The arch is very dark in the opening view                              |
| 82      | Tunnel lining, tunnel now pale blue with depth instead of a white disc | The cliff's ends stop abruptly on the plain                            |
| 91      | Torn ends, the lit stretch, phone frame                                |                                                                        |
| 92      | Bluer lamps, sun and brown dwarfs in the frame, wider mouth            |                                                                        |
| 105     | Lower sun, bluer cells, phone frame                                    | The drum is hard to see, and the phone cuts the tips of two sails      |

## The other 43: choices I made for you

- Limits count every pass, as for the first four, and the phone's limit is the one that decides.
- Stations with no named character show "Nobody you know" in the viewer.
- Stations 31 and 51, and 32 and 65, aren't among the guide's closest pairs, but their black shapes were too close. I changed 51 and 65.
- Frame rates are still from one Mac only. Nothing has been tried on a real phone.

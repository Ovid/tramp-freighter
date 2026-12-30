# Experimental 3D stations

**Goal:** a setting, off by default, that replaces the docked screen's painting with the station's 3D model. With it off, nothing changes and nothing extra downloads.

## 1. Stop the freeze, then test on real devices (needs you)
- In the existing viewer, prepare each station's shaders with three.js's `compileAsync`, and draw nothing until it finishes. No patch to three.js is needed.
- Keep three.js's shader error check on, for players too, but run it early: call `getUniforms()` on every program as soon as `compileAsync` finishes, before anything draws. That takes about 4 ms. Left until the first draw, it blocks for about 300 to 400 ms. Leave skies that the station doesn't use out of the scene first, or a fault in one would reject a good model.
- Set `renderer.debug.onShaderError` to report a rejected shader. Step 6 says what the game does then.
- Prepare the glow's shaders the same way, on a shape without normals. With normals, three.js compiles them all again at the first draw.
- `compileAsync` can't reach the shadow pass or the sky background. Draw each once to a tiny offscreen target, in separate tasks. The viewer also draws its sky cube as it starts, so prepare that shader early too.
- Measured with new shaders at stations 0, 6, and 78 on a Mac: the longest freeze was 1.7 to 2.4 seconds before, and 131 to 160 ms with all but the sky cube prepared. At Sol on an iPhone it went from 2,387 to 237 ms, which is still over the limit. The sky cube took 159 ms there, and preparing it is untested.
- Make the viewer show its frame rate, its longest freeze, how many shaders were rejected, and whether the browser has `KHR_parallel_shader_compile`. Without that, `compileAsync` doesn't really wait, so such devices stay on the painting.
- Add an option that puts a new constant in every shader. Browsers and drivers cache shaders, so a repeat visit looks fine even when a first one freezes.
- Add an option to `cdp.mjs` that accepts connections from the local network and prints the address to open. It is off by default.
- Open it on a phone and an ordinary laptop. Try 0 first, for the cost of opening, then 1, 49, 57, and the slowest: 78, 45, and 6. Note any crash. Sol has run at 60 frames a second on an iPhone. The other six are untested there.
- **If anything freezes for over 200 ms (my proposed limit), or it runs below 24 frames a second, stop here.** Change the budget or the effects, or leave such devices on the painting.

## 2. Ship the models
- Keep one copy of the built files (4.8 MB), committed in `public/stations/`. The Blender scripts write there, and the viewer, `measure.mjs`, and `ids.mjs` read from there, so that rebuilding one station with `one.sh` can't leave the game with an old model. Remove `viewer/data/` and its line in `.gitignore`.
- Add a test that every station in the game has a model, and that the three shared textures exist.

## 3. Move the renderer into the game
- Turn `scripts/stations/viewer/app.js` into `src/features/station-3d/`: loading, materials, sky, framing, and a scene with start, resize, and dispose.
- Make the viewer page use the same code, so there is one renderer and `check.mjs` still tests it.
- Make the renderer and camera controls through `src/game/engine/three-setup.js`, like the star map. `createRenderer()` needs options first: it turns on edge smoothing, which the viewer leaves to its own passes, and it sorts see-through things for the star map's lanes.
- The viewer page runs without a build, so it can't yet resolve that file's `@game` and `three/examples/jsm` imports. Add both to the page's import map, and let `cdp.mjs` serve the game files they need.
- Keep one station in GPU memory at a time.
- Put the numbers in one grouped `STATION_3D_CONFIG` in `src/game/render-config.js`, as the star map and code viewer do. That needs no lint exception. Share a few names for the repeated technical numbers, such as `VECTOR3_COMPONENTS`. Numbers inside shader code stay there. Compare pictures from `shots.mjs` before and after, to catch a mistyped number.
- The moved code must pass the strict type check (240 errors today, from an estimated 40 to 60 causes) and have tests, or `make all` fails on types and coverage. Stub `WebGLRenderer`, as the code viewer's tests do. Leave the viewer's form and screenshot hooks in `scripts/`.

## 4. Add the setting
- Store it per device, following `src/sound/sound-settings.js`, so a new game doesn't reset it.
- Add "3D stations (experimental)" to the desktop and phone settings, in all eight languages.

## 5. Show it on the docked screen
- Always draw the painting first. Swap in the model once it has loaded, its shaders are ready, and it has drawn a frame.
- Desktop: the sky fills the window behind the panels. Phone: the model stays in the 16:10 frame.
- Drag sideways to turn, while vertical swipes still scroll. Honor reduced motion, and add dark backing behind headings.
- Load the renderer with `import()`, and start the download on arrival in the system. If the browser asks to save data, wait until the player docks.
- Stop drawing whenever the station can't be seen: when the tab, the map, the code viewer, or a full-screen panel on a phone hides it, or when it is scrolled out of view (`IntersectionObserver`, which can't detect a panel on top). On desktop it keeps moving around an open panel.

## 6. Fall back safely
- Return to the painting on missing WebGL, a lost context, a failed download, or a rejected shader, including one made after the model is showing. Log which shader failed, and why. A slow start needs no rule, because the painting stays up until the model is ready. Undocking cancels a load in progress.
- Survive a crash that kills the tab, where no fallback code can run. Store a marker on the device before the renderer starts. Clear it when 3D stops or the page is hidden, and set it again when drawing resumes. While drawing, also hold a browser lock (Web Locks), which the browser releases when the window closes or crashes. If the marker is there at the next launch and no window holds the lock, turn the setting off, show the painting, and tell the player why, in all eight languages. Otherwise, a save made while docked could crash every time the player continues. Web Locks needs HTTPS or `localhost`. Without it, a launch that finds the marker removes it, and takes it for a crash only if no window that is drawing puts it back within a second.
- If frames average below 24 a second over 3 seconds, step down once and measure again. Ignore the first second, and any time drawing is stopped. The steps are: resolution, glow, edge smoothing, shadows, then the painting. Turning shadows off makes three.js rebuild every lit shader, which took 331 to 1,308 ms on a Mac. So for that step, return to the painting, prepare the new shaders as in step 1, then swap the model back in. The next station starts at the level the last one reached, until the game is reloaded. The limit is under 30 because Safari appears to hold iPhones to about 30 in Low Power Mode.

## 7. Check
- Write tests first for the setting, fallback, rejected shaders, crash marker with a second window open, step-down (including the painting shown while shadows turn off), stopping when hidden, data saver, and cleanup. Then run `make all`, compare all 47 stations with the viewer, and repeat step 1 in the game.

## Not included
- Changing the models, replacing the paintings with stills, the colony after the credits, and turning it on by default.

## Questions for you
- Is 4.8 MB of built files in git acceptable? Each rebuild adds to the history. I'd accept it, because deploying then doesn't need Blender.
- Should turning it on apply at once while docked on desktop? I'd say yes.

# Experimental 3D stations

**Goal:** a setting, off by default, that replaces the docked screen's painting with the station's 3D model. With it off, nothing changes and nothing extra downloads.

## 1. Stop the freeze, then test on real devices (needs you)
- In the existing viewer, prepare each station's shaders with three.js's `compileAsync`, and draw nothing until it finishes. No patch to three.js is needed.
- Deal with three.js's shader error check, which otherwise blocks at each shader's first draw. Turn it off with `renderer.debug.checkShaderErrors = false`, but keep it on in development and in `check.mjs`, or a broken shader fails silently.
- Prepare the glow's shaders the same way, and find what else blocks when the viewer opens. On a Mac with new shaders, opening froze for 1.8 seconds, and preparing both sets cut that to 0.5.
- Make the viewer show its frame rate and longest freeze, and whether the browser has `KHR_parallel_shader_compile`. Without that, `compileAsync` doesn't really wait.
- Add an option that puts a new constant in every shader. Browsers and drivers cache shaders, so a repeat visit looks fine even when a first one freezes.
- Open it on a phone and an ordinary laptop. Try 0 first, for the cost of opening, then 1, 49, 57, and the slowest: 78, 45, and 6. Note any crash.
- **If anything freezes for over 200 ms (my proposed limit), or it runs badly, stop here.** Change the budget or the effects, or leave such devices on the painting.

## 2. Ship the models
- Commit the built files (4.8 MB) to `public/stations/`, and make `build.sh` copy them there.
- Add a test that every station in the game has a model, and that the three shared textures exist.

## 3. Move the renderer into the game
- Turn `scripts/stations/viewer/app.js` into `src/features/station-3d/`: loading, materials, sky, framing, and a scene with start, resize, and dispose.
- Make the viewer page use the same code, so there is one renderer and `check.mjs` still tests it.
- Make the renderer and camera controls through `src/game/engine/three-setup.js`, like the star map. `createRenderer()` needs options first: it turns on edge smoothing, which the viewer leaves to its own passes, and it sorts see-through things for the star map's lanes.
- The viewer page runs without a build, so it can't yet resolve that file's `@game` and `three/examples/jsm` imports. Add both to the page's import map, and let `cdp.mjs` serve the game files they need.
- Keep one station in GPU memory at a time. Put numbers in a config module, which needs a lint exception like the others.

## 4. Add the setting
- Store it per device, following `src/sound/sound-settings.js`, so a new game doesn't reset it.
- Add "3D stations (experimental)" to the desktop and phone settings, in all eight languages.

## 5. Show it on the docked screen
- Always draw the painting first. Swap in the model once it has loaded, its shaders are ready, and it has drawn a frame.
- Desktop: the sky fills the window behind the panels. Phone: the model stays in the 16:10 frame.
- Drag sideways to turn, while vertical swipes still scroll. Honor reduced motion, and add dark backing behind headings.
- Load the renderer with `import()`, and start the download on arrival in the system. Skip it if the browser asks to save data.
- Stop drawing when the tab, the map, or the code viewer hides the station.

## 6. Fall back safely
- Return to the painting on missing WebGL, a lost context, a failed download, or a first frame that takes over 3 seconds. The 3-second rule acts only after a slow start. It can't interrupt a freeze, which is why step 1 comes first.
- Survive a crash that kills the tab, where no fallback code can run. Store a marker on the device before the renderer starts. Clear it when 3D stops or the page is hidden, and set it again when drawing resumes. If it is still there at the next launch, turn the setting off, show the painting, and tell the player why, in all eight languages. Otherwise, a save made while docked could crash every time the player continues.
- If frames are slow, step down once each: resolution, glow, edge smoothing, shadows, then the painting.

## 7. Check
- Write tests first for the setting, fallback, crash marker, step-down, and cleanup. Then run `make all`, compare all 47 stations with the viewer, and repeat step 1 in the game.

## Not included
- Changing the models, replacing the paintings with stills, the colony after the credits, and turning it on by default.

## Questions for you
- Is 4.8 MB of built files in git acceptable? Each rebuild adds to the history. I'd accept it, because deploying then doesn't need Blender.
- Should turning it on apply at once while docked on desktop? I'd say yes.

# Experimental 3D stations

**Goal:** a setting, off by default, that replaces the docked screen's painting with the station's 3D model. With it off, nothing changes and nothing extra downloads.

## 1. Test on real devices first (needs you)
- Open the existing viewer on a phone and an ordinary laptop. Try 0, 1, 49, and 57, on a first load and a second.
- Note the frame rate, any freeze, and any crash. **If it runs badly, stop here and change the budget or the effects.**

## 2. Ship the models
- Commit the built files (4.8 MB) to `public/stations/`, and make `build.sh` copy them there.
- Add a test that every station in the game has a model, and that the three shared textures exist.

## 3. Move the renderer into the game
- Turn `scripts/stations/viewer/app.js` into `src/features/station-3d/`: loading, materials, sky, framing, and a scene with start, resize, and dispose.
- Make the viewer page use the same code, so there is one renderer and `check.mjs` still tests it.
- Keep one station in GPU memory at a time. Put numbers in a config module, which needs a lint exception like the others.

## 4. Add the setting
- Store it per device, following `src/sound/sound-settings.js`, so a new game doesn't reset it.
- Add "3D stations (experimental)" to the desktop and phone settings, in all eight languages.

## 5. Show it on the docked screen
- Always draw the painting first. Swap in the model once it has loaded and drawn a frame.
- Desktop: the sky fills the window behind the panels. Phone: the model stays in the 16:10 frame.
- Drag sideways to turn, while vertical swipes still scroll. Honor reduced motion, and add dark backing behind headings.
- Load the renderer with `import()`, and start the download on arrival in the system. Skip it if the browser asks to save data.
- Stop drawing when the tab, the map, or the code viewer hides the station.

## 6. Fall back safely
- Return to the painting on missing WebGL, a lost context, a failed download, or a first frame that takes over 3 seconds.
- If frames are slow, step down once each: resolution, glow, edge smoothing, shadows, then the painting.
- three.js 0.150 has no `compileAsync`, so preventing the first-load freeze needs a small trial before the rest of step 5.

## 7. Check
- Write tests first for the setting, fallback, step-down, and cleanup. Then run `make all`, compare all 47 stations with the viewer, and repeat step 1 in the game.

## Not included
- Changing the models, replacing the paintings with stills, the colony after the credits, and turning it on by default.

## Questions for you
- Is 4.8 MB of built files in git acceptable? Each rebuild adds to the history. I'd accept it, because deploying then doesn't need Blender.
- Should turning it on apply at once while docked on desktop? I'd say yes.

# Cultural regions: images to generate

Nine images: five region emblems (icons) and four dock scenes. Each entry
below is complete. Attach its reference images, paste its prompt and its
negative prompt, and save the result under the file name given.

These prompts are the Tier 9 entries in `docs/new-images.md`, with the base
prompts filled in. If you change a prompt here, change it there too.

## Before you start

- **Format:** square (1:1), 1024 px or larger, PNG.
- **Tint:** phosphor green (`#00ff88`) for all nine.
- **No text:** no letters, numbers or words anywhere in any image.
- **Reference images** are for style only: the brushwork, palette, outlines
  and lighting. Tell the generator not to copy their subject. A line like this
  works: *"Match the painting style, palette and lighting of the attached
  images. Do not copy their subject."*

## After you generate

1. Save each PNG under `images/` at the path given in its entry.
2. Run `scripts/build-portraits.sh` (it needs `brew install webp`). It writes
   `public/portraits/<category>/<name>.webp`.
3. Delete the image's line from `PENDING_ART` in
   `tests/unit/portrait-assets.test.js`. That test fails on purpose while a
   file listed there exists, so the list shrinks as art lands.
4. Run `npm test -- tests/unit/portrait-assets.test.js`, then commit the PNG
   and the WebP together.

---

## Part 1: region emblems (5 icons)

These are shown at 48 px, next to the region's name in the system panel, so
each needs one bold, simple object. All five must look like one family: same
camera angle, same light from the upper left, same scale.

**Reference images (attach all three for every emblem):**

- `images/icon/commodity_grain.png`
- `images/icon/commodity_medicine.png`
- `images/icon/commodity_tritium.png`

These are the look to match: a single painted object on plain black with a
faint green glow, chunky brushwork and dark outlines.

**Icon base prompt.** Put this before every emblem's own prompt:

> RETRO SCI-FI VIDEO-GAME INVENTORY ICON, A SINGLE OBJECT, hand-painted
> digital illustration in the style of 1990s adventure-game inventory items,
> visible brush strokes, simplified chunky shapes, bold dark outlines,
> posterised limited palette of about 10 colours. The object is centred and
> fills most of the frame, in a slight three-quarter view, lit from the upper
> left. Plain black background with a faint phosphor green (#00ff88) glow
> behind the object. Gritty, worn, blue-collar space-trucker aesthetic.
> Square format, readable at 32 pixels.

**Negative prompt (all five emblems):**

> photorealistic, photograph, 3D render, octane, unreal engine, text, letters,
> numbers, words, logo, watermark, label, UI, border, frame, multiple objects,
> person, people, hands, face, busy background, scene, scanlines, glossy,
> clean studio lighting, anime, chibi

### 1. Sol Sphere

- **Save as:** `images/icon/region_sol_sphere.png`
- **The region:** the crowded, regulated core with the big labs. Medicine is
  cheap and grain is dear.
- **Prompt:** *(icon base prompt)* A round brass seal of a small sun inside a
  ring of concentric orbits, stamped like a customs permit.

### 2. Centauri Cluster

- **Save as:** `images/icon/region_centauri_cluster.png`
- **The region:** frontier farms. Grain is cheap and electronics are dear.
- **Prompt:** *(icon base prompt)* A wooden harvest crest: three sheaves of
  grain bound over a pair of close twin stars.

### 3. Sirius Compact

- **Save as:** `images/icon/region_sirius_compact.png`
- **The region:** wealthy, and buys longevity. Electronics are cheap and
  medicine is dear.
- **Prompt:** *(icon base prompt)* A polished gilt medallion of a bright star
  over a stack of coins, with a ribbon.

### 4. Eridani Federation

- **Save as:** `images/icon/region_eridani_federation.png`
- **The region:** union yards, where industry burns fuel. Ore is cheap and
  tritium is dear.
- **Prompt:** *(icon base prompt)* A scuffed steel union badge: a gear crossed
  with a wrench, with a hard hat on top.

### 5. Outer Reach

- **Save as:** `images/icon/region_outer_reach.png`
- **The region:** frontier fuel, where things keep breaking. Tritium is cheap
  and parts are dear.
- **Prompt:** *(icon base prompt)* A battered, dented tin tag with a single
  crooked star scratched into it and a loose bolt.

---

## Part 2: region dock scenes (4 scenes)

Each scene is the picture for a region's first-dock event, seen on the
ship's CRT screen. They are shown small, so each needs one clear focal
object. The Sol Sphere event reuses the existing customs inspector
(`encounter/inspection`), so it needs no new image.

**Reference images (attach all three for every scene):**

- `images/narrative/scene_jump_quiet_moment.png`
- `images/narrative/scene_dock_sol_first.png`
- `images/narrative/scene_jump_salvage.png`

These are the look to match: painted 1990s adventure-game stills, green
phosphor tint, scanlines, rounded CRT corners and a soft vignette.

**Scene base prompt.** Put this before every scene's own prompt:

> RETRO SCI-FI VIDEO-GAME SCENE ILLUSTRATION, NO PEOPLE, hand-painted digital
> illustration in the style of 1990s adventure-game cutscene stills, visible
> brush strokes, simplified shapes, confident dark outlines, posterised limited
> palette of about 16 colours. Shown on an old CRT screen aboard a small
> freighter. Muted colours with a subtle phosphor green (#00ff88) tint in the
> shadows and glow. Faint horizontal scanlines, slight phosphor bloom, soft
> vignette with slight screen curvature. Gritty, lived-in, blue-collar
> space-trucker aesthetic. Square format, one clear focal object, strong
> readable shapes.

**Negative prompt (scenes 6 to 8):**

> photorealistic, photograph, photo, realistic skin texture, skin pores,
> detailed wrinkles, film still, cinematic, movie still, depth of field, bokeh,
> lens blur, film grain, hyperrealistic, 3D render, octane, unreal engine, text,
> letters, words, logo, watermark, signature, UI, border, frame, anime, chibi,
> Pixar style, glossy, clean studio lighting, bright background, hands
> covering face, extra fingers, distorted face, person, people, face, human
> figure, hands, readable text, numbers

### 6. Centauri Cluster: the harvest table

- **Save as:** `images/narrative/scene_region_centauri.png`
- **In the game:** "The Centauri Cluster runs on harvest. A long table is set
  on the dock apron, loaded with fresh bread and tubers." A farmer says: "Sit.
  Eat. Nobody trades hungry out here."
- **Prompt:** *(scene base prompt)* A long rough wooden table set on the apron
  of a frontier space dock, loaded with loaves of fresh bread, baskets of
  tubers and steaming bowls. A battered freighter waits behind it and crop
  domes glow in the distance.

### 7. Sirius Compact: the gala

- **Save as:** `images/narrative/scene_region_sirius.png`
- **In the game:** "Sirius Compact money has a way of turning every dock into
  a party. Tonight it is a gala, glass in every hand." A steward says: "The
  Compact toasts all visitors. Do join us."
- **Prompt:** *(scene base prompt)* A glittering gala on a space dock: a
  polished floor, a long table of champagne flutes and silver trays,
  chandeliers and a banner of a bright star. At the edge of the floor, a lone
  scuffed work boot and a grimy cargo crate look out of place. No people.

### 8. Eridani Federation: the picket line

- **Save as:** `images/narrative/scene_region_eridani.png`
- **In the game:** "Union pickets ring the yard gate. They are not blocking it
  exactly, just standing very close." A woman in a hard hat says: "Federation
  yards are on a work stoppage. Respect the line, spacer."
- **Prompt:** *(scene base prompt)* The gate of a big orbital shipyard, with a
  row of blank picket signs on sticks and hard hats set along a painted line
  on the deck, as if a crowd had just stepped back. Cranes and a half-built
  hull loom behind, idle.

### 9. Outer Reach: the man by the airlock

- **Save as:** `images/narrative/scene_region_outer_reach.png`
- **In the game:** "Nobody in the Outer Reach asks what you carry. A man
  leans on a crate by your airlock, hands visible." He says: "Got a thing
  needs moving. Don't ask what. Don't ask who."
- **The exception:** this is the only scene with a figure in it, and only as
  a silhouette. So drop "NO PEOPLE" from the base prompt, and use the
  negative prompt below in place of the shared one. It keeps "face", so no
  face is drawn.
- **Prompt:** *(scene base prompt, without "NO PEOPLE")* A dim, patched-up
  airlock corridor on a frontier dock, with a sparking conduit and a leaking
  pipe. A figure in a long coat is a dark silhouette, leaning on a plain crate
  beside the hatch, hands open and visible.
- **Negative prompt:**

> photorealistic, photograph, photo, realistic skin texture, skin pores,
> detailed wrinkles, film still, cinematic, movie still, depth of field, bokeh,
> lens blur, film grain, hyperrealistic, 3D render, octane, unreal engine, text,
> letters, words, logo, watermark, signature, UI, border, frame, anime, chibi,
> Pixar style, glossy, clean studio lighting, bright background, extra
> fingers, distorted face, face, multiple people, readable text, numbers

---

## Checklist

| # | Image | Save as | Done |
|---|---|---|---|
| 1 | Sol Sphere emblem | `images/icon/region_sol_sphere.png` | ☐ |
| 2 | Centauri Cluster emblem | `images/icon/region_centauri_cluster.png` | ☐ |
| 3 | Sirius Compact emblem | `images/icon/region_sirius_compact.png` | ☐ |
| 4 | Eridani Federation emblem | `images/icon/region_eridani_federation.png` | ☐ |
| 5 | Outer Reach emblem | `images/icon/region_outer_reach.png` | ☐ |
| 6 | Centauri harvest table | `images/narrative/scene_region_centauri.png` | ☐ |
| 7 | Sirius gala | `images/narrative/scene_region_sirius.png` | ☐ |
| 8 | Eridani picket line | `images/narrative/scene_region_eridani.png` | ☐ |
| 9 | Outer Reach airlock | `images/narrative/scene_region_outer_reach.png` | ☐ |

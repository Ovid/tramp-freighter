# Enter the Matrix: a viewer for the game's own code

## Why

People who play the game, or hear how it was built, may want to know how the code works and whether it is really production quality. GitHub answers neither question quickly. An Easter egg in settings lets them fly through the code as a starmap, drill down to the source, and see the evidence, good and bad.

## Goals

- A visitor can go from the whole codebase to a region, a file, and its source, and back up again, without getting lost.
- A visitor can judge quality from real figures, including the weak spots.
- The way back to the game is always on screen.
- It feels like part of this game: the starmap's look, with a Matrix entrance and the same green code on the links the visitor points at.

## Non-goals

- Editing code, or searching inside it.
- Showing history, authors, or complexity scores.
- Showing styles, type declarations, translation files, or tests as stars. Tests are listed and linked to GitHub.
- Handling the browser's Back button. It leaves the page, as it does everywhere in the game.

## What would make this a failure

- It shows a figure that is stale, wrong, or flattering by omission.
- It draws every link at once and teaches nothing.
- It slows the game down, or adds more than a few kilobytes of text to the download, for someone who never opens it.
- It changes the game in progress, or a player can't get back to it.
- It can be used only with a mouse.

## Research

- [CodeCity, ICSE 2011](https://wettel.github.io/download/Wettel11a-icse.pdf): a 3D view scored 24% better on correctness than Eclipse plus Excel, but was not compared with a flat view. Excel stayed better at precise questions.
- [Steinbeck, Koschke, and Rüdel](https://see.uni-bremen.de/wp-content/uploads/2021/03/Comparing-the-EvoStreets-Visualization-Technique.pdf), 34 participants: people liked 3D, but it had no real advantage over 2D for solving tasks.
- [Cockburn, Karlson, and Bederson](https://www.microsoft.com/en-us/research/wp-content/uploads/2008/01/cockburn-ComputingSurveys09.pdf): abrupt zoom changes make people reorient themselves. Animation eases this but does not remove it.

So the sphere is for exploring, and the panel beside it answers precise questions in text.

## Approaches

1. **Sphere plus evidence panel (chosen by Ovid).** The only one that serves both exploring and judging. It is the most work, and the figures must be made fresh for each release.
2. **Sphere alone.** Memorable, but poor at precise questions, and it shows no evidence.
3. **Flat, sortable map or list.** Clearest for comparing files, but no Easter egg.

Drawing every file and link at once was rejected: it would have about 18 times the starmap's lanes.

Ovid also chose the look, from a clickable mockup: **the starmap's colours with a Matrix entrance**. The green code on the beams was added while building.

After seeing it built, Ovid found it garish and too busy, and it was quietened:

- **Code runs only on what is pointed at.** Running on every beam and lane at once, it left the eye nowhere to start.
- **The region colours are muted,** so that green is left to the code and the lanes. One green for every star was tried and rejected: all the files then competed equally.
- **The stars have their own, tighter glow,** fainter than the starmap's.
- **Touch screens have no pointer,** so they see the code rain but no code on the links.

The settings label is **Enter the Matrix**.

## What the visitor sees

### Getting in

**Enter the Matrix** is the last action button in the desktop settings menu, and sits with the other action buttons in the phone toolbar's menu. It is available wherever those menus are, except while a jump is playing, when it is disabled: the jump would carry on underneath, and an encounter could open behind the viewer. The dialog opens as soon as the button is pressed, covers the game, and takes focus, so a jump can't start while the rest downloads. Until then it shows the trail, **Back to game**, a link to the project on GitHub, and a loading message. Code rain falls for about two seconds over the sphere, then clears. The controls work during the rain.

### The levels

```
 Code › Trade and ship › trading.js  [↑ Up]  [✕ Back to game]  [GitHub]
┌───────────────────────────────┬──────────────────────────┐
│          ·  ✦   ·             │ trading.js               │
│      ✦ ───── ✹ ───── ✦        │ what it does             │
│          ·  /  \  ·           │ [Read the source]        │
│           ✦     ✦             │ lines, coverage, tests   │
│     (selected file's lanes)   │ uses / used by           │
└───────────────────────────────┴──────────────────────────┘
```

| Level | Sphere | Panel |
|---|---|---|
| Whole codebase | Every file as a star, clustered by region. Star size follows line count. One curved beam per linked pair of regions, thicker for more links, fading from one region's colour to the other's. Beams are very faint until a region, or one of its stars, is pointed at: then the other regions' stars dim, and its beams brighten, with the entrance's green code running along them | What the stars and beams mean, headline figures, weak spots, design decisions, and the list of regions |
| Region | That region's files spread over the sphere; the rest recede | What the region does, its files, largest first, and the regions it is linked to, with the number of links |
| File | Lanes to the files it uses and the files that use it, wherever they are. Code runs along a lane only while the file at its other end is pointed at | Overview, figures, both lists of links, and the tests that import it |
| Source | As for the file | The whole file, as text, with comments, keywords, strings, numbers, and tags in colour. A separator changes its width, from 20% to 80% of the view |

Every star and lane that can be followed on the sphere is also a button in the panel. Choosing a linked file in another region moves to that region.

### The sphere's layout

Every file has its own place on the sphere's surface, and no two share one. The same files always get the same places, whatever order they are listed in.

### Getting back

- Each step in the trail is a button that returns to that level. The last step is the current one.
- **Up** and **Escape** go up one level. At the top, Escape returns to the game, and Up is not shown.
- **Back to game** is on screen at every level.
- The camera moves smoothly between levels. After going up, the region or file just left is ringed for a few seconds.
- Back in the game, everything is as it was. The settings menu is still open on desktop, and focus is on the button that opened the viewer, or on the main content if that button is gone.

### Regions

Folders make poor regions: two hold 81% of the files, and fewer than half of all links stay inside one. The regions are named by purpose instead: Encounters, People and stories, Starmap and travel, Trade and ship, Language and sound, Game state and saves, Rules and tools, and Screens and controls.

An ordered table maps paths to regions, and the most specific path wins. Each top-level folder has a fallback, so a new file always lands somewhere sensible. A test fails if a file has no region or if a row matches no file.

### Evidence

At the top level:

- Code files, test files, statement coverage, recorded design decisions, and files that no test imports directly.
- **Weak spots:** the five least covered files and the five largest. Each opens that file.
- The titles of the design decisions, each linked to GitHub, and links to the lists of known issues: the main backlog (`docs/backlog.md`), and the one left by code reviews (`paad/code-reviews/backlog.md`), described as unchecked and possibly out of date.
- A line saying these are the project's own figures, with the command that reproduces them.

"No test imports it directly" does not mean untested, and the panel says so. A test imports a file directly if the test file itself names it in an `import` statement or an `await import()`. Reaching it through a shared helper doesn't count.

For each file: line count, statement coverage, and the test files that import it, linked to GitHub.

Rules for honest figures:

- A figure is measured when the site is built, never typed in.
- Coverage counts real statements, not lines, so comments and blank lines never raise it. The figures match what `make cover` reports.
- Coverage is shown only in a build started by the command that has just run the whole suite with coverage, such as `make deploy`. Every other build says "not measured". Comparing dates is not enough: a test weakened after the run, or a run of one test file, would pass off wrong figures as fresh. If any file is unmeasured, the headline coverage says so too. Files the coverage setup excludes, such as `main.jsx`, always read "not measured" and don't affect the headline.
- A file's overview comes only from the `@fileoverview` comment that opens it, which lint requires of every file, shown without its tags or any "Spec: Requirements" lines. A comment about a function is never shown in its place.

### Names

Several files share a name, such as `danger.js`. Those labels add the folder: `danger.js (constants)`.

## Constraints

- **Nothing loads until it is opened,** apart from the button, a small dialog shell, and the viewer's interface text, a few kilobytes that travel with the rest of the game. The shell holds the trail, **Back to game**, the focus trap, and the loading and failure messages. The panel, the sphere, and the data arrive as one download inside it, and each file's source is another. If one fails, the shell says so, and the visitor can still go back to the game.
- **It never touches the game.** It reads and writes no game state and saves nothing.
- **The starmap stays mounted, but stops drawing** while the viewer is open. The map's existing `hidden` prop also removes the phone toolbar, which would lose the button that focus returns to, so pausing needs to be separate from hiding.
- **It must not call the starmap's scene, star, or lane builders.** They share module-level state with the live map, and a second scene would break its lanes or dispose its textures. Generic helpers, such as label decluttering, drag detection, and the star texture, can be reused.
- **It releases its graphics memory and its WebGL context** every time it closes, and creates only one context per visit. Three.js's `dispose()` does not release the context; `forceContextLoss()` does. Browsers limit the contexts on a page and drop the oldest, which would be the starmap's.
- **Without WebGL,** the panel still works, and a message replaces the sphere.
- **Accessibility.**
  - The viewer is a dialog that traps focus.
  - An Enter still held from the button that opened or closed it presses nothing else. `src/components/first-click.js` drops its repeats for the whole app, because every dialog had the same fault.
  - After each move, focus goes to the panel's heading, so a screen reader announces the new level.
  - The canvas is decorative to a screen reader, because the panel holds everything on it.
  - Uses and used-by are told apart by their lists, not only by lane colour.
  - The colours in the source are decoration: the text is complete without them.
  - The separator beside the source can be moved with the left and right arrow keys, and has a name and a value for screen readers.
  - With reduced motion there is no rain, no idle rotation, and no camera travel, and the code on a pointed-at link holds still.
- **Phones.** The sphere takes the top part of the screen and the panel the rest. Source fills the screen under the trail and buttons, so there is no separator.
- **Languages.** All interface text, including region names and descriptions, is in the three catalogs. The label is "Entrar en Matrix" in Spanish and "Entrer dans la Matrice" in French. File names, overview comments, source, and design decision titles stay in English, and `docs/adding-a-language.md` says so.
- The built page's security policy allows only same-origin loading, with no inline scripts or `data:` URLs.

## How it gets built

These are my calls:

- **The map data** is made by a small Vite plugin and imported like a module, so it works the same in development, tests, and the build. It uses TypeScript's parser, already installed, to find links. Only runtime imports count, both `import` statements and `import()` with a literal path; type references in comments don't. The same rule finds the files each test imports.
- **The source** comes from Vite's own raw-file imports, one download per file, rather than the published source maps. Source maps don't exist in development and leave out two files.
- **Three.js draws the sphere.** The game already loads it.
- **js-tokens colours the source.** It is the one new dependency, and downloads with the viewer. It must stay out of Vite's dependency preparation (`optimizeDeps.exclude`), or the dev server crashes.
- **`make deploy` runs the tests with coverage before it builds.** Today it only builds, so figures would be missing. A failing test will now stop a deploy.
- **Links to tests and design decisions point to the commit that was built,** so they keep working and match the figures shown. Links to the two backlogs point to `main`, where the lists are current. `make deploy` stops if the working tree has uncommitted changes or the commit is not on GitHub. A build without git links everything to `main`.

### Before the viewer

Two changes to the whole codebase came first, and both are on `main`:

- **Coverage uses Vitest's Istanbul provider,** which counts real statements. The v8 provider it replaced counted every line as a statement, comments and blank lines included.
- **Every source file opens with a `@fileoverview` comment,** and lint enforces it. The rule can't judge whether an overview is true; that is for review.

## Testing

- **Map data:** links are found and resolved, every file has exactly one region, coverage reads "not measured" unless the build follows a full coverage run, a file imported only through `await import()` counts as imported, and an overview is never taken from a function's comment.
- **Moving around:** down and up through every level by click and by keyboard, Escape at each level, exit from each level, and focus after each move and after leaving.
- **The game:** the button is disabled during a jump, the dialog covers the game and holds focus while the viewer downloads, a failed download shows a message and still lets the visitor leave, closing releases the WebGL context, the game's state is unchanged after a visit, and the starmap stops drawing and then resumes.
- **Deploying:** `make deploy` stops on uncommitted changes and on a commit that is not on GitHub.
- **By hand:** the look, the entrance, and the frame rate, on a desktop and on a phone. Open and close the viewer 20 times, then check that the starmap still draws.

## Left to the builder

Exact positions and spacing, camera timing, label density, the rain effect, the fallback rows and exact file membership of each region, file layout, and the wording of the panel text.

# Tramp Freighter Blues

**You owe a loan shark 100,000 credits, your ship is falling apart, and all you want is to retire. Can you?**

Tramp Freighter Blues is a space trading survival game set among the real stars near Earth. You're not a hero or an admiral. You're a broke captain with an old freighter, hauling whatever pays through a web of wormholes, trying to stay one jump ahead of your debts.

![Tramp Freighter Blues](screenshots/main.png)

## Why Play It

**The stars are real.** The map holds 135 actual stars in 99 systems within 20 light-years of Sol: Alpha Centauri, Barnard's Star, Tau Ceti, and more. You fly a 3D starmap of the neighborhood we'll actually explore someday.

**Where you are matters.** The systems you can reach belong to five regions, and each has one good it sells at a discount and one it pays a premium for. The Centauri Cluster is frontier farms, so grain is cheap. The Sol Sphere is crowded and has to eat, so haul it there. The Sirius Compact is wealthy and would like to live forever, so it overpays for medicine. The union yards of the Eridani Federation burn through tritium, and out in the Outer Reach, where things keep breaking, they want parts. So will you.

**Every jump costs you something.** Fuel runs low. Your hull takes hits. Your engines wear out and your life support needs repairs. A good trade means nothing if you can't afford to fix the ship that carries it.

**The people remember you.** Stations are full of characters with their own lives: a dock worker who might tip you off, a chaplain who listens, an information broker who sells what she knows, a gambler who always has an angle. Be decent to them and doors open. Cross them and they don't forget.

**Your debt has a face.** Marcus Cole lent you the money, and he wants it back. Pay on time, or pay him in favors: a sealed package you don't open, a passenger you don't ask about.

**Trouble finds you.** Pirates, customs inspections, distress calls in the dark, and breakdowns at the worst moment. Each one is a choice: fight, run, bribe, talk, or help, and each one has consequences.

**There's a way out.** You want to retire. There's a path. You need to find it.

## What's In It

- A 3D starmap of real nearby stars, connected by wormholes
- Five regions, each with its own prices, its own welcome the first time you dock, and locals with opinions about the place
- Commodity trading with shifting prices, economic events, and brokers who sell market tips
- Ship systems that wear down — fuel, hull, engines, life support
- Named NPCs with branching dialogue and relationships that grow (or sour) over time
- Pirate encounters, customs inspections, distress calls, and mechanical failures
- Delivery, fetch, and passenger contracts
- A multi-stage quest line with an endgame and epilogue
- Fully playable in English, French, German, Spanish, Brazilian Portuguese, Indonesian, Simplified Chinese, Japanese, and Russian, with more languages planned

## Play It

You [can play for free online](https://curtispoe.org/paad/tramp-freighter/). It runs in your browser. No server, no account; saves live in your browser. The game starts in your browser's language; switch any time with the globe on the title screen.

If you'd rather play locally, you can clone the repo and run it yourself.
You'll need Node.js 22 or later.

```bash
git clone https://github.com/Ovid/tramp-freighter/
cd tramp-freighter
npm install
npm run dev
```

Then open `http://localhost:5173`.

## Technical Details

- **Stack:** React 18, Three.js, Vite
- **Platform:** Browser-based, no server required
- **Storage:** Saves in browser localStorage
- **Tests:** Vitest, with property-based testing (fast-check)

Developers: see [DEVELOPMENT.md](DEVELOPMENT.md).

## Contributing

This is a personal project, but feedback, bug reports, and collaboration are welcome. Please open an issue if you hit a problem or have an idea.

Many thanks to [myrrhlin](https://github.com/myrrhlin) for excellent feedback and testing!

## How It Was Built

Tramp Freighter Blues was built entirely with AI. It's the test bed for [PAAD](https://github.com/Ovid/paad), a set of tools for the four places AI coding breaks down: Pushback, Alignment, Architecture, and Discipline. To learn how to use it, read the [PAAD tutorial](https://curtispoe.org/paad/).

## License

MIT License — see [LICENSE.md](LICENSE.md) for details.

---

_"The stars are far apart, but the people who live among them are closer than you think."_

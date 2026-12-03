# Tramp Freighter Blues

**You owe a loan shark 100,000 credits, your ship is falling apart, and all you want is to retire. Can you?**

Tramp Freighter Blues is a space trading survival game set among the real stars near Earth. You're not a hero or an admiral. You're a broke captain with an old freighter, hauling whatever pays through a web of wormholes, trying to stay one jump ahead of your debts.

![Tramp Freighter Blues](screenshots/main.png)

## Why Play It

**The stars are real.** The map holds 117 actual stars in 84 systems within 20 light-years of Sol: Alpha Centauri, Barnard's Star, Tau Ceti, and more. You fly a 3D starmap of the neighborhood we'll actually explore someday.

**Every jump costs you something.** Fuel runs low. Your hull takes hits. Your engines wear out and your life support needs repairs. A good trade means nothing if you can't afford to fix the ship that carries it.

**The people remember you.** Stations are full of characters with their own lives: a dock worker who might tip you off, a chaplain who listens, an information broker who sells what she knows, a gambler who always has an angle. Be decent to them and doors open. Cross them and they don't forget.

**Your debt has a face.** Marcus Cole lent you the money, and he wants it back. Pay on time, or pay him in favors: a sealed package you don't open, a passenger you don't ask about.

**Trouble finds you.** Pirates, customs inspections, distress calls in the dark, and breakdowns at the worst moment. Each one is a choice: fight, run, bribe, talk, or help, and each one has consequences.

**There's a way out.** Get close to the right people and a longer story opens up: a series of missions for an engineer with a prototype and a plan to go somewhere no wormhole reaches.

## What's In It

- A 3D starmap of real nearby stars, connected by wormholes
- Commodity trading with shifting prices, economic events, and brokers who sell market tips
- Ship systems that wear down — fuel, hull, engines, life support
- Named NPCs with branching dialogue and relationships that grow (or sour) over time
- Pirate encounters, customs inspections, distress calls, and mechanical failures
- Delivery, fetch, and passenger contracts
- A multi-stage quest line with an endgame and epilogue

**Honest warning:** this is alpha. Prices may be off, difficulty hasn't been tuned, and some encounters are rougher than others. It's playable, and it's a real game, but it isn't balanced yet.

## Play It

You [can play for free online](https://curtispoe.org/paad/tramp-freighter/). It runs in your browser. No server, no account; saves live in your browser.

If you'd rather play locally, you can clone the repo and run it yourself.
You'll need Node.js 20 or later.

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

Tramp Freighter Blues was built entirely with AI. It's the test bed for [PAAD](https://curtispoe.org/paad/tramp-freighter/), a set of tools for the four places AI coding breaks down: Pushback, Alignment, Architecture, and Discipline.

## License

MIT License — see [LICENSE.md](LICENSE.md) for details.

---

_"The stars are far apart, but the people who live among them are closer than you think."_

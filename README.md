# best-spot-the-difference-game-20261215-0400

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/waz5211/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/waz5211/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

## Double Take — Spot the Difference

Two near-identical pictures, a handful of sneaky changes. How sharp are your eyes?

**Double Take** is a complete spot-the-difference game with three hand-painted
canvas scenes — no image files, no libraries, no network requests. Every scene
is drawn procedurally in code, twice: once as the original and once with a
handful of details quietly altered (a lighthouse changes its stripes, a cat
gains a scarf, a duck paddles away, the moon fills in…). Decorative detail is
seeded, so the two pictures are identical everywhere except at the differences.

### The scenes

1. **Harbor at Dawn** — 9 differences among gulls, sails, bunting and a dock cat.
2. **Market Morning** — 10 differences across fruit and bakery stalls, a clock
   tower, paper lanterns, pigeons and a bicycle.
3. **Garden at Dusk** — 10 differences among string lights, a tea table,
   fireflies, a gnome and a pond.

### How to play

- Click **either** picture where they differ. Found differences are ringed with
  a tick badge on **both** pictures; the HUD counts how many are still hiding.
- Scoring: +100 per find, plus a streak bonus for consecutive finds, −25 per
  miss, −50 per hint, and a time bonus for finishing quickly. Earn up to
  ★★★ per scene; best scores and stars are remembered between visits.
- **Hints:** 3 per scene — a pulsing dashed ring shows where to look.
- **Magnifier:** press `Z` (or the 🔍 button) and hover to inspect details at
  nearly 2× zoom.
- **Keyboard:** arrow keys move a mirrored aiming ring, `Enter` marks it,
  `H` hint, `R` restart, `1`/`2`/`3` switch scene, `M` mute, `Esc` menu.
- Sound is synthesized live with WebAudio — a pentatonic chime climbs as you
  find more, with a fanfare and confetti when a scene is solved.

### Run it

The game is the static `game/` folder. Serve it locally with the bundled
server (Node 22+, standard library only) and open the page:

```sh
node serve.ts          # then open http://localhost:8080
```

Or simply open `game/index.html` in a desktop browser — it plays fully
offline. Screenshot states used for `screenshots/` are built in:
`?shot=title`, `?shot=play&level=1&found=4`, `?shot=win&level=3`.

### Layout

- `game/index.html` — page, HUD and overlay styling
- `game/src/scenes.js` — the three scene painters and their difference lists
- `game/src/art.js` — shared drawing helpers (clouds, cats, bunting, …)
- `game/src/main.js` — game flow, rendering, input, magnifier, confetti
- `game/src/audio.js` — WebAudio sound effects
- `main.ts` / `vendor/makefun-game.ts` — make.fun entry packaging (dossier)
- `screenshots/` — real browser renders of the game

MIT licensed; see `LICENSE`.

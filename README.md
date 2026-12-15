# 🏮 Twin Lantern Harbor — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ELGANTENG/twin-lantern-harbor/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ELGANTENG/twin-lantern-harbor/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Built for the [make.fun spot-the-difference bounty](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).


Every place in Twin Lantern Harbor exists twice — but the twin picture is
hiding changes. A roof changed colour. A cat vanished. A sail grew a stripe.
A cloud started raining. Find them all before the clock runs out!

![Night Festival level, mid-hunt: four differences circled, five still hiding](screenshots/1-night-festival.jpg)

## How to play

- Two near-identical pictures sit side by side: **ORIGINAL** and **TWIN**.
- Click a difference on **either** picture to mark it. Found differences get
  a green ring and a check badge on both pictures, and the big gold counter
  shows how many are still hiding.
- **Wrong clicks** cost 50 points, break your combo, and (in Timed mode)
  burn 5 seconds.
- Chain finds without a mistake to build a **combo streak** — each step adds
  bonus points and raises the pitch of the find chime.
- Stuck? You get **3 hints** per level: a golden pulse marks one hiding spot
  (for 75 points).
- Clear a level for a star rating, a time bonus, and a flawless bonus if you
  never misclicked or hinted. Run out of time and the remaining differences
  are revealed in gold so you can study them before retrying.

### Controls

| Input | Action |
|---|---|
| Mouse / touch | Click a difference on either picture |
| Arrow keys | Move the keyboard reticle |
| Tab | Swap the reticle between pictures |
| Enter / Space | Mark at the reticle |
| H | Hint |
| P / Esc | Pause (pictures are covered — no peeking) |
| R | Restart level |
| N | Next level (on the win screen) |
| M | Mute |

## Features

- **12 hand-tuned levels** — Dawn Harbor, Sunny Market, Rainy Old Town,
  Cherry Garden, Snowy Village, Desert Oasis, Pine Forest Camp, Night
  Festival (with a turning ferris wheel), Beach Boardwalk, Autumn Farm,
  Neon City Dusk, and the Starlight Harbor finale.
- **Rising difficulty**: 5 → 12 differences per level, busier scenes, tighter
  clocks, and subtler tricks — early levels recolour and remove things,
  later ones shuffle, resize, and flip details like lit windows, awning
  stripes, a cat's tail, or fruit appearing in a tree.
- **Six kinds of difference**: recolour, vanish, appear, shuffle sideways,
  change size, and variant flips — each announced by name in the found list.
- **Two modes**: Timed (beat the clock) and Relaxed (coffee, no clock).
- **Procedural illustrated scenes**: every house, boat, stall, lantern string
  and cat is drawn from code on canvas — no image assets, no downloads.
  Gentle synchronized animation (bobbing boats, flickering lamps, rain,
  snow, twinkling stars) keeps both pictures alive without hiding changes.
- **Synthesized sound**: WebAudio chimes, buzzes, hint sparkles and win/lose
  jingles — no audio files.
- **Progress that sticks**: stars per level and best score in `localStorage`,
  levels unlock as you clear them.
- **Zero network requests**: plain static files, works offline in desktop
  Chrome. Replays reshuffle the scene with a new seed.

![Dawn Harbor, the first level](screenshots/2-dawn-harbor.jpg)
![Starlight Harbor finale, 12 differences](screenshots/3-starlight-harbor.jpg)
![Level menu with star progress](screenshots/4-level-menu.jpg)

## Run it locally

No build step. Serve the `game/` folder with any static server:

```sh
node serve.ts          # then open http://localhost:8080
# or: python3 -m http.server -d game 8080
```

Demo states used for the screenshots above are built in, e.g.
`?shot=play&level=7&found=4`, `?shot=win&level=2`, `?shot=menu`.

## Project layout

```
game/index.html      page, HUD, overlays (menu / pause / win / lose)
game/src/config.js   12 levels, scoring rules, difficulty curve
game/src/scenes.js   procedural scene builder + difference mutations
game/src/render.js   canvas painter for both pictures, markers, effects
game/src/state.js    game state machine: score, combo, clock, hints, saves
game/src/input.js    mouse/touch + keyboard reticle
game/src/audio.js    synthesized WebAudio sound kit
game/src/shots.js    screenshot/demo states (?shot=…)
game/src/main.js     boot, render loop, HUD wiring
main.ts              hands the entry in (copies game/ + screenshots/, writes dossier)
serve.ts             tiny local static server
```

## License

MIT — see [LICENSE](LICENSE).

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/prellxz-gm/turkey-run-game-01-a/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/prellxz-gm/turkey-run-game-01-a/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

# Farmyard Dash — a turkey escape game

A turkey escapes becoming Thanksgiving dinner. Outrun the farmer through the
farmyard and into the kitchen: jump fences, hay bales and puddles, duck under
washing lines, leap the hot oven and time the swinging carving knife, grab
corn for points, and reach 1200 m to escape. Three stumbles and the farmer
catches you.

![Farmyard Dash in play](screenshots/2-play.jpg)

## How to play

- **Space / ArrowUp / click / tap** — jump
- **ArrowDown** — duck and slide under washing lines
- **R** — restart after being caught or escaping
- **P** — pause, **M** — mute

The farmer closes in every time you stumble — watch the farmer meter. The
kitchen stage starts at 500 m, the escape at 1200 m. Best score is saved in
your browser. All art is drawn in code and all sounds are synthesized with
WebAudio; the game makes no network requests.

## Run it

```sh
cd game
python3 -m http.server 8080
# open http://localhost:8080
```

No build step, no dependencies — vanilla JavaScript and Canvas 2D.

## Bounty

Built for the make.fun bounty: https://make.fun/bounty/turkey-run-game-01

---

Made for make.fun — ref jyrqfb5w

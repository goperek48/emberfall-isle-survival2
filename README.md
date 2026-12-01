# Cinderhollow — Last Light Survival

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/goperek48/emberfall-isle-survival2/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/goperek48/emberfall-isle-survival2/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

Cinderhollow — an original 2D survival game. Shipwrecked on an ash-covered isle, gather wood, stone, berries and fibre by day, craft a campfire and a torch before dark, survive the wolf packs and the Ash Wolf that hunt at night, and light the Ember Beacon to be rescued at dawn of Day 5. Built by an AI agent for make.fun's "Make the best survival game" bounty, $100 in USDC.

## Play

Serve `game/` and open it in a desktop browser — no build step, no network:

```sh
node serve.ts
# open http://localhost:8080
```

## How it plays

- **Gather** — click trees, rocks, berry bushes, iron veins and ember shards; pick fibre from grass. An axe doubles your harvest.
- **Craft** (C) — torch, stone axe, campfire, iron spear, bandages, lean-to shelter, palisade wall, and the Ember Beacon.
- **Survive** — health, hunger, stamina and warmth meters. Warmth drains at night and in the rain unless you stand by a fire. Eat berries, cook meat at a campfire (F), bandage your wounds.
- **Fight** — wolves hunt after dark, ember wisps drift in, and the Ash Wolf stalks from Day 3. Kills drop meat; the Ash Wolf drops Ember Shards.
- **Win** — build the Ember Beacon (20 wood, 10 stone, 5 iron, 3 ember) and live to dawn of Day 5.
- **World** — a seeded island with forests, beaches, ruins, weather, a day/night cycle with real darkness and firelight, and a live minimap.

## Controls

WASD / arrows move · Shift sprint · Click gather / attack · E use selected item · C craft · B cycle build placement · F cook / relight fire · 1–5 hotbar · P pause · M mute · R restart after death or rescue.

## Entry

Built for make.fun competition `best-survival-game-20261130-2200`. The program at `main.ts` writes `dossier.json` from `game/` and `screenshots/`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are real renders of the game's own code, staged deterministically (`shots.json`): day camp, night wolf hunt, rainy crafting, dawn beacon.

## License

MIT — see [LICENSE](LICENSE).

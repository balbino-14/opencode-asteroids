# AGENTS.md

## Project
- Static HTML5 Canvas Asteroids clone. No package manager, bundler, or dependencies.
- Files: `index.html` (shell + 800x600 canvas, loads `game.js`), `game.js` (all game logic), `favicon.svg`, `README.md`.

## Run / verify
- Run locally: open `index.html` directly, or `npx serve .` then visit `http://localhost:3000` (per README; no pinned dev server).
- No build, lint, typecheck, or automated tests configured. Manual smoke test in browser is the only verification.

## Code map (`game.js`, single-file, order matters)
- Input: `keys`/`justPressed` + `pressed(code)` (consumes one-shot presses). Key codes used: `ArrowLeft/Right/Up`, `Space`, `KeyS` (cycle skins).
- Core classes: `Bullet`, `Asteroid`, `Ship`, `Particle`.
- Game state/globals: `ship, bullets, asteroids, particles, score, lives, level, state, deadTimer`.
- Loop: `initGame()` -> `requestAnimationFrame(loop)`; `loop` caps `dt` to 0.05s and calls `update(dt)` then `draw()`.
- State machine (`state`): `'playing' | 'dead' | 'gameover'`. `Space` shoots during play and restarts on gameover.

## Game-specific conventions / gotchas
- World is toroidal: use `wrap(v, max)` for positions; canvas size is fixed `W=800, H=600`.
- Asteroid size is `1..3` (small->large). `RADII/SPEEDS/POINTS` are indexed by size (index 0 unused); keep these arrays aligned when changing sizes/scoring.
- `Asteroid.split()` returns 2 children of `size-1` (or empty at size 1). Level clears when `asteroids.length === 0` -> `nextLevel()` spawns `3 + level` large asteroids.
- Ship respawn uses invincibility timer (`invincible` seconds) with blink in `draw()`; collision checks are skipped while invincible.
- Power-ups (`POWERUP_STYLES`, class `PowerUp`, spawned on asteroid destroy with chance, one of three types): `speed` doubles ship thrust for 5s (`ship.speedBoost`), `triple` fires 3 parallel bullets for 5s (`ship.tripleShot`), `shield` blocks enemy bullets and collisions for `SHIELD_DURATION` (`ship.shieldTimer` / `hasShield`); effects refresh on pickup and HUD stacks `drawPowerBar()` timers.
- Enemy projectiles (`Bullet` with `enemy = true`, cap `MAX_ENEMY_BULLETS`, `updateEnemyShots(dt)`): large asteroids and `ShootingStar` shoot toward the ship; they only hit the ship (absorbed by the shield) and never damage asteroids.
- Special asteroid implemented: `ShootingStar` (separate `shootingStars` array/timer, not part of level-clear count). Fast, TTL-limited, no split, awards `points`; neon green blinking outline/glow with solid vertex dots.
- Skins implemented: `SKINS` catalog (id, name, stroke/fill/flame/glow, polygon `points`, optional `detail`/`flameX`) + `drawShipShape()` shared by `Ship.draw()` and `drawLifeIcon()`. `skinIndex` persisted in `localStorage` under `'asteroids.skin'` by id; `updateSkinSelection(dt)` runs at the top of `update()` so `KeyS` works in every state. All polygons stay inside `ship.radius`/`NOSE` so collisions and bullet spawn are unchanged.

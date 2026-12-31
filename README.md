<div align="center">

<img src="assets/icon-rounded.png" width="112" alt="Pixel Wars icon">

# Pixel Wars

**A territory battle you can hang on a wall.**

[**▶ Play it live**](https://clavellina84.github.io/pixel-wars/) · [Hang it on a wall](#wall-display) · [How the physics works](#the-physics)

<img src="assets/demo.gif" width="800" alt="Twelve territories in the Ink palette, each with one ball, carving into each other">

</div>

Two to twelve colors, one ball each. Every ball is trapped inside its own color, bounces off enemy cells and paints them as it goes. No players, no rules beyond geometry: the war runs itself, forever.

The whole game is one `index.html`. No dependencies, no build step, no tracking. (`sw.js` only makes it work offline, and `assets/` holds the icon and the pictures on this page.)

**Try a link:** [Ink, 12 territories](https://clavellina84.github.io/pixel-wars/?wall=1&k=12&palette=ink&speed=1&drill=1) · [Neon, last color standing](https://clavellina84.github.io/pixel-wars/?wall=1&k=8&palette=neon&speed=3&eat=1) · [The classic duel](https://clavellina84.github.io/pixel-wars/?wall=1&k=2)

---

## What it does

- **2 territories** — the classic left/right duel. Pick any two colors, or one of six curated pairs.
- **3–12 territories** — a Voronoi map, one ball per color, named colors, live leaderboard.
- **Seeded games** — every game shows its seed. Same seed and same settings → the exact same game, tick for tick. Tap the seed chip to replay one.
- **Picture mode** — tap the board: it takes over the whole screen. The world itself becomes a rectangle in the shape of your device (portrait, landscape, phone, tablet), so there are no black bars and nothing is stretched. Rotate it and it rebuilds. Entering or leaving starts a new game. If a game ends in EAT mode, the winning color holds for 10 seconds and a new game begins. Add to Home Screen on iOS for a true fullscreen wall display; the screen stays awake while it runs.
- **Sound** — optional. Each ball has its own note on a pentatonic scale, synthesized in the browser. Off by default.
- **OLED care** — optional, for screens that can burn in. See [Wall display](#wall-display).
- **Wall link** — one button turns your current settings into a link that opens straight into picture mode, already running.
- **Living clock** — optional. The time appears inside the board, drawn with the board's own cells: each digit is a shade of whoever owns that ground, so the war keeps running through it. Drawing only; the bounces never notice.
- **Battle of the day** — optional. The date decides the seed, the territories, the palette and DRILL. A new one starts at midnight.
- **Save picture** — saves the board as an image, about 4K on its long side. In picture mode, press and hold the board.
- **Works offline** — after the first visit it opens without internet. Online, it always loads the newest version.

### Physics toggles

| toggle | off | on |
|---|---|---|
| **DRILL** | strict physics — a wall of cells reflects the ball once | original Pong Wars behaviour — two contacts on one axis cancel and the ball tunnels, carving fjords and islands |
| **EAT** (4+ territories) | balls bounce off each other elastically | when two balls touch, the one with more momentum (territory × speed) absorbs the other; last color standing wins |

With EAT off, ball–ball collisions are elastic (equal masses, normal-component exchange). The **SPEED** slider is a time multiplier — it changes how many physics ticks run per second, never the physics itself.

---

## The physics

The engine is the original Pong Wars engine by [Koen van Gilst](https://github.com/vnglst/pong-wars): 8 contact points around each ball, per-component speed clamped to [0.20, 0.40] cells per tick, a tiny per-tick noise term, 100 ticks per second. Kept as-is, with one correction and two additions.

**The correction.** The original's collision routine is not mirror-symmetric: `Math.cos(π/4)` and `Math.sin(π/4)` differ in their last bit, so the four diagonal contact points disagree on which axis to flip, and when two sample points land in the same cell the first one in loop order decides the bounce. Net effect, measured over 300 seeded games: the right side ends up ahead, **51.76% vs 48.24%** (±0.21, ~9σ). Pixel Wars decides the bounce axis from the cell's position relative to the ball center, independent of sample order. Result: **50.03% ± 0.11**. Dynamics otherwise unchanged.

**The additions.** Elastic ball–ball collisions (the one place the original ignores physics: balls pass through each other ~12% of the time), and the inelastic merge used by EAT mode, with masses sampled at the start of each tick so update order can't decide who is bigger.

**Verification.** Everything above was measured with a headless re-implementation of the engine:
- symmetry: 50.03% ± 0.11 (2 sides), no bias by index across 12 territories
- reproducibility: identical grids after 30 000 ticks for the same seed, with collisions on
- invariants: cell conservation, bounds, NaN, speed range, no revived balls — 210 games across all toggle combinations, 3.7 M ticks, zero violations
- emergent behaviour: territory acts like a spring around its equilibrium (measured restoring force), frontiers erode rather than smooth (compactness 0.53 → 0.21), faster balls hold slightly more territory (r = 0.26)

Games with EAT off don't end — the geometry is self-balancing (a smaller territory means more frontier hits per second). That's the original's nature and it's kept on purpose: a 100% conquest is possible in principle and, in practice, a matter of decades. The engine checks for it every tick anyway.

---

## Controls

| | |
|---|---|
| **Start / Pause** | button |
| **Reset** | new random seed |
| **tap the board** | picture mode on/off |
| **seed chip** | type a seed to replay a game |
| **TERRITORIES** | 2–12 (new game) |
| **SPEED** | 0.5×–6× time multiplier |
| **color dots / pickers** | change any territory's color live |
| **OLED** | screen care on/off (hue drift, dimming, night ghost) |
| **WALL LINK** | puts your settings in the URL and copies it |
| **CLOCK** | the time, inside the board |
| **DAILY** | battle of the day; changing territories, colors, DRILL, EAT or the seed leaves it |
| **SAVE PICTURE** | high-resolution image; press and hold the board in picture mode |
| **palettes** | Neon · Earth · Sunset · Ink (3+ territories) |

---

## Wall display

1. Open the live URL in Safari and choose your territories, palette, speed and toggles.
2. Tap **WALL LINK**, then Share → **Add to Home Screen**.
3. Open it from the Home Screen. It starts by itself, full screen, with those settings.

The screen is kept awake while it runs. Some browsers only allow that after a touch, so if yours dims, tap the board twice or set the device's auto-lock to Never. Sound always needs a tap, so it is not part of the link.

The battle of the day starts the same for everyone on the same date. It plays out on a board shaped like each screen, so two devices only match if their boards have the same shape (outside picture mode they always do). Different browsers can also round the math differently, so two boards may drift apart as the hours pass.

### Link settings

`index.html?wall=1&k=12&palette=ink&speed=1&oled=1`

| | |
|---|---|
| `wall=1` | open in picture mode, running |
| `k` | territories, 2–12 |
| `speed` | 0.5–6 |
| `palette` | `neon`, `earth`, `sunset`, `ink` (3+ territories) |
| `c` | custom colors, one hex per territory, separated by `-` |
| `drill=1` `eat=1` `oled=1` `clock=1` | turn a toggle on |
| `daily=1` | battle of the day (the date picks `k`, `palette`, `drill` and `c`) |

### OLED care

OLED pixels wear with the light they emit, so large flat areas left on for days can leave a mark. LCD screens don't need this. With **OLED** on:

- **Hue drift** — the board's colors turn a full 360° every 24 hours, spreading the work across red, green and blue. Too slow to notice.
- **Dimming** — the board is drawn at 65% light.
- **Night ghost** — from 00:00 to 06:00 it fades to 10%, just enough to see something alive in there. A tap wakes it for 60 seconds, then it fades back.

The clock moves a little every minute for the same reason. It is drawing only: the physics and the seed are untouched. It reduces wear; it can't rule out burn-in.

Works as a kiosk on any tablet (Fully Kiosk Browser on Android, WebFrame on iPadOS) or on a Raspberry Pi + monitor in Chromium kiosk mode.

---

## Lineage

- Engine: [Pong Wars](https://github.com/vnglst/pong-wars) by Koen van Gilst
- Multi-territory idea: [Brick Territories](https://bleuje.github.io) by Etienne Jacob ([Bleuje](https://github.com/Bleuje))
- Live color pickers: [Dynamic Pong Wars](https://github.com/markodenic/dynamic-pong-wars) by Marko Denic
- Named colors and leaderboard: Color Siege by Vigants Lesausks ([@vigants](https://x.com/vigants))
- Built with Claude (Anthropic)

If you make your own version, open a PR on the [original repo](https://github.com/vnglst/pong-wars) to get it listed — that's how this chain works.

## License

MIT. Do what you want, keep the credits. The engine comes from Pong Wars, also MIT, © Koen van Gilst. See [LICENSE](LICENSE).

---

Paco Marroquín

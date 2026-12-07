# The Angle

A faithful, fully playable recreation of [Angle](https://angle.wtf/) — a daily
geometry estimation game. Estimate the hidden angle in four attempts or less.

This is an independent recreation for demonstration purposes and is not
affiliated with the original game.

## Quick start

```bash
npm install
npm run dev
```

Open the printed local URL. For a production build:

```bash
npm run build
npm run preview
```

## Game rules

- The fixed ray points right; the second ray is rotated counter-clockwise by the
  hidden angle.
- Enter a whole number from **5° to 354°** and press **Enter** or **Guess!**.
- You get four attempts in the daily puzzle and in every practice round.
- After each guess the arrow says whether to go higher or lower, and the
  temperature says how close the guess was:

| Difference | Feedback |
| --- | --- |
| 0° | Perfect! |
| 1–3° | Boiling! 🔥 |
| 4–10° | Hot! |
| 11–25° | Getting Hot |
| 26–50° | Warm |
| 51–90° | Cold! ❄️ |
| 91°+ | Freezing! 🧟 |

Daily results feed your statistics. Practice is unlimited and never affects
your daily streak or guess distribution.

## Daily puzzle basis

- Dates and resets use **UTC**. A new daily angle is available at **00:00 UTC**.
- The target is derived deterministically from the date key (`YYYY-MM-DD`) with
  a stable string hash. The same date produces the same angle for every player,
  with no server or random seed shared between players.
- The app checks for rollover every 15 seconds, when the tab becomes visible, and
  on every load. Historical results are preserved across rollovers.

## Persistence

State is saved in `localStorage` under `the-angle:` keys:

| Key | Contents |
| --- | --- |
| `the-angle:daily:v1` | Current daily date, target, guesses and status |
| `the-angle:practice:v1` | Current practice target, guesses and status |
| `the-angle:results:v1` | Completed daily results used for statistics |
| `the-angle:theme:v1` | `light` or `dark` |

Statistics (played, win %, current streak, max streak, distribution) are derived
from the saved daily results, so refreshing or rolling into a new day never
duplicates or loses history. A synchronous submission guard prevents a rapid
double click or double Enter from recording the same guess twice.

There is no authentication backend. The account panel is explicitly local-only;
sign-in and cloud sync are marked as a future integration point rather than
faked.

## Architecture

```text
src/
  components/      Presentational UI (angle, input, history, modals, etc.)
  hooks/           useGame, useTheme and persistence orchestration
  logic/           Pure game engine and helpers
    angle.ts             SVG geometry, arc flags and paths
    angleGenerator.ts    Random practice angles
    dailyPuzzle.ts       UTC date keys, deterministic daily target, countdown
    gameState.ts         Guessing rules and round transitions
    guessEvaluator.ts    Parsing, direction and difference
    temperatureFeedback.ts
    statisticsCalculator.ts
    streakCalculator.ts
    storage.ts           Versioned, validated localStorage access
    share.ts             Share text, clipboard and Web Share API
  styles/          Design tokens, reset and animations
```

The game engine is independent of React. The UI renders what the engine returns;
it never computes the answer or feedback on its own.

## SVG angle rendering

`getAngleGeometry()` uses the mathematical coordinate system:

```text
x = cx + r * cos(theta)
y = cy - r * sin(theta)
```

The arc starts on the right-pointing ray and sweeps counter-clockwise to the
second ray (`sweep-flag="0"` in SVG coordinates). The large-arc flag is set when
the target is over 180°, so reflex angles trace the measured angle rather than
its supplementary angle. The geometry is generated from the hidden target for
every angle, not hard-coded.

## Accessibility & responsiveness

- Dialog focus trapping, Escape to close, focus restoration and body scroll lock.
- Labelled numeric input, keyboard submission, live feedback announcements and
  reduced-motion support.
- Responsive from 320 px to desktop, with no horizontal overflow; the angle,
  controls and modals are checked at mobile viewport sizes.
- Light and dark themes respect the stored preference and default to the system
  preference.

## Tests

```bash
npm test
```

The Vitest suite covers angle geometry at 5°, 45°, 90°, 135°, 180°, 225°, 270°,
315° and 354°, all temperature boundaries, first/fourth-attempt wins, losses,
duplicate submissions, deterministic daily generation, UTC rollover, storage
sanitisation, streak edge cases and statistics.

## Asset note

The Boston-Regular webfont and the Angle mark were retrieved from the reference
site to reproduce its appearance. Review their licensing before using this
recreation commercially; replace them with licensed equivalents if needed.

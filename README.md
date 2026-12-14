# TICOH RUBIK'S CUBE SOLVER

A Vite + vanilla JavaScript application with a Three.js cube view and a Kociemba two-phase solver powered by `cubejs`.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Build

```bash
npm run build
```

Vercel can deploy this repository with the Vite preset. Build command: `npm run build`; output directory: `dist`.

## Features in this build

- 2×2 and 3×3 sticker entry using six colour faces.
- Standard face notation (`U R F D L B`, prime, and half turns).
- Kociemba two-phase 3×3 engine (`cubejs`).
- 2×2 corner-state lift into a virtual 3×3 state, then solved with the same engine.
- Sticker-count checks and 3×3 cubie reachability checks.
- Three.js orbitable 3D cube, scramble/reset, solution list, guided move stepping, timer, best-time and solve count in local storage.
- No backend, API key, or paid service required.

## Important input convention

Enter faces in the standard `U R F D L B` order. Each face is read left-to-right, top-to-bottom while looking directly at that face. Keep the cube in the standard orientation: white/up, red/right, green/front, yellow/down, orange/left, blue/back. The six face centre colours on a 3×3 are fixed.

## Engineering notes / release gate

This is a client-side starter implementation, not a claim of independently certified production readiness. Before public release, complete a device/browser QA pass and verify 2×2 corner facelet orientation against physical cubes. The 3D view is an orbitable state visualizer; the current move playback updates the logical cube at each step but does not yet perform a fully interpolated layer-turn animation. The UI includes the controls and solver path, but this build should not be advertised as passing every final requirement until that animation and the 2×2 face-orientation QA are completed.

## Sources and licenses

- `cubejs` — MIT, Kociemba two-phase 3×3 solver.
- `three` — MIT, 3D rendering.

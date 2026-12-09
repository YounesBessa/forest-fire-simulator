# Forest Fire Simulator

A browser simulation of a forest fire spreading across a grid, step by step, where you can pause, step, restart, tune the spread probability and click to start new fires.

**Live demo:** https://forest-fire.demo.younesbessa.com

![Screenshot](docs/screenshots/main.png)

> Technical exercise for a job interview (February 2024), solo.

## Features

- A grid forest where each burning cell turns to ash and sets each of its 4 neighbours on fire with probability `p`.
- Start / Pause, Step (one step at a time) and Restart buttons; the run stops by itself when the fire is out.
- Sliders for the speed (steps per second) and the spread probability, applied live.
- Click or drag on the forest to start new fires.
- Live statistics: step count, trees, burning cells, ash, % burnt.
- Grid size, starting fires and parameters come from `config.json`; an invalid config shows a clear message instead of crashing.

![Demo](docs/screenshots/demo.gif)

## Tech stack

**HTML · CSS · vanilla JavaScript · p5.js 1.11** (from a CDN with an SRI hash) · tests with `node:test`

## Run it locally

The page fetches `config.json`, which browsers block on `file://`, so serve the folder over HTTP:

```sh
git clone https://github.com/YounesBessa/forest-fire-simulator.git
cd forest-fire-simulator
npm start          # or: python -m http.server 8000
```

Open <http://localhost:8000>. Run the tests with `npm test` (Node 20+, no dependencies to install).

## How it works

- `forest.js` holds the model with no p5.js or DOM code: config validation, the grid, one simulation `step`, statistics and `ignite`. The tests in `test/` run against it with Node.
- Each step is synchronous: the next grid is computed from a snapshot of the current one, so every cell has the same chance of catching fire whatever the iteration order.
- `simulation.js` is the p5.js sketch: it loads the config, sizes the canvas to `cols × resolution` by `rows × resolution`, draws the grid every frame and wires the controls.
- The site is fully static (no build step), so the folder can be published as is (e.g. Cloudflare Pages).

<details><summary>Project structure</summary>

```
index.html          # page layout and controls
style.css           # styles
forest.js           # simulation model (pure functions, unit-tested)
simulation.js       # p5.js sketch: rendering, controls, statistics
config.json         # simulation parameters
test/               # node:test unit tests
docs/screenshots/   # README images
```

</details>

<details><summary>Configuration</summary>

`config.json`:

| Key | Description |
| --- | --- |
| `dimensions.cols`, `dimensions.rows` | Grid size in cells |
| `initialFire` | List of `{"x", "y"}` cells on fire at start (`x` = column, `y` = row, 0-based) |
| `probabilityOfPropagation` | Probability `p` (0 to 1) that fire spreads to each adjacent cell; can be changed live with the slider |
| `frameRate` | Initial speed in steps per second (slider: 1 to 30) |
| `resolution` | Size of one cell in pixels; the canvas size is derived from it |

With 4-neighbour spreading, values of `p` below roughly 0.5 usually die out after a few steps; the default of `0.6` burns most of the forest.

</details>

<details><summary>The original exercise</summary>

- The forest is a grid of `h × w` cells and time is discrete.
- In the initial state, one or more cells are on fire.
- If a cell is on fire at step `t`, then at step `t+1` the fire in that cell goes out (it becomes ash and can never burn again), and the fire has a probability `p` of spreading to each of the 4 adjacent cells.
- The simulation stops when no cell is on fire anymore.
- Grid size, initial fires and `p` are parameters stored in a configuration file.

</details>

## Team & credits

Written by Younès Bessa. The synchronous update (collecting cells to ignite before applying them) was contributed by [Antoine Kingue](https://github.com/AntoineKM) in PR #2.

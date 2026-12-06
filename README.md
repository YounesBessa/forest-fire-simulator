# Forest Fire Simulator

A small browser simulation of a forest fire spreading across a grid, written in plain JavaScript with [p5.js](https://p5js.org/).

> Built as a technical exercise for a job interview (February 2024). The original brief (in French) is summarised below.

## The exercise

- The forest is a grid of `h x w` cells.
- Time is discrete: the simulation advances step by step.
- In the initial state, one or more cells are on fire.
- If a cell is on fire at step `t`, then at step `t+1`:
  - the fire in that cell goes out (the cell becomes ash and can never burn again);
  - the fire has a probability `p` of spreading to **each of the 4 adjacent cells** (up, down, left, right).
- The simulation stops when no cell is on fire anymore.
- Grid size, initially burning cells and the propagation probability are program parameters stored in a configuration file.

## Features

- Grid rendered on a canvas: green = unburnt forest, red = on fire, grey = ash.
- Synchronous step-by-step update: the next state is computed from a snapshot of the current one, so every cell has the same chance of catching fire regardless of iteration order.
- Fire spreads to the 4 orthogonal neighbours, each independently with probability `p`.
- The animation stops automatically when the fire is out.
- All parameters live in `config.json`.

## Tech stack

- HTML + vanilla JavaScript
- p5.js 1.11.13, the latest 1.x release (loaded from the cdnjs CDN, pinned with a Subresource Integrity hash). p5.js 2.x removed `preload()`, which this sketch uses, so it stays on the maintained 1.x line.
- No build step, no dependencies to install

## Project structure

```
index.html      # Loads p5.js and the simulation script
simulation.js   # Simulation logic (p5.js preload/setup/draw loop)
config.json     # Simulation parameters
```

## Running it

The page loads `config.json` with `fetch`/`loadJSON`, which browsers block on `file://` URLs, so serve the folder with any static file server:

```sh
git clone https://github.com/YounesBessa/forest-fire-simulator.git
cd forest-fire-simulator
python -m http.server 8000      # or: npx serve .
```

Then open <http://localhost:8000>. The simulation starts immediately; reload the page to run it again (each run is random).

## Configuration

`config.json`:

| Key | Description |
| --- | --- |
| `dimensions.rows`, `dimensions.cols` | Grid size in cells |
| `initialFire` | List of `{x, y}` cells on fire at start (`x` = column, `y` = row, 0-based) |
| `probabilityOfPropagation` | Probability `p` (0 to 1) that fire spreads to each adjacent cell |
| `frameRate` | Simulation steps per second |
| `resolution` | Size of one cell in pixels |
| `canvasWidth`, `canvasHeight` | Canvas size in pixels |

With 4-neighbour spreading, values of `p` below roughly 0.5 usually die out after a few steps; the default of `0.6` gives a fire that burns most of the forest.

## Limitations

- `canvasWidth`/`canvasHeight` are not derived from the grid size: keep them equal to `cols * resolution` and `rows * resolution`, or part of the grid will be cropped or the canvas will have empty space.
- `initialFire` coordinates are not validated; a cell outside the grid causes an error at startup.
- There are no controls (pause, restart, step) and no statistics display; reload the page to restart.

## Credits

Written by Younès Bessa. The synchronous update (collecting cells to ignite before applying them) was contributed by [Antoine Kingue](https://github.com/AntoineKM) in PR #2.

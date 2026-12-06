// Pure simulation model (no p5.js, no DOM) so it can be unit-tested with Node.
// Cell states: 0 = tree, 1 = burning, 2 = ash.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Forest = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const TREE = 0;
  const BURNING = 1;
  const ASH = 2;

  const NEIGHBOURS = [
    [0, -1], // up
    [0, 1], // down
    [-1, 0], // left
    [1, 0], // right
  ];

  /** Returns a list of human-readable problems with a config object (empty if valid). */
  function validateConfig(config) {
    const errors = [];
    if (!config || typeof config !== 'object') return ['config.json is empty or not a JSON object.'];

    const dims = config.dimensions || {};
    const isPositiveInt = (v) => Number.isInteger(v) && v > 0;
    if (!isPositiveInt(dims.cols)) errors.push('"dimensions.cols" must be a positive integer.');
    if (!isPositiveInt(dims.rows)) errors.push('"dimensions.rows" must be a positive integer.');

    const p = config.probabilityOfPropagation;
    if (typeof p !== 'number' || p < 0 || p > 1) {
      errors.push('"probabilityOfPropagation" must be a number between 0 and 1.');
    }
    if (config.frameRate !== undefined && !(typeof config.frameRate === 'number' && config.frameRate > 0)) {
      errors.push('"frameRate" must be a positive number.');
    }
    if (config.resolution !== undefined && !isPositiveInt(config.resolution)) {
      errors.push('"resolution" must be a positive integer (cell size in pixels).');
    }

    if (!Array.isArray(config.initialFire)) {
      errors.push('"initialFire" must be a list of {"x": column, "y": row} cells.');
    } else if (isPositiveInt(dims.cols) && isPositiveInt(dims.rows)) {
      config.initialFire.forEach((cell, index) => {
        const { x, y } = cell || {};
        if (!Number.isInteger(x) || !Number.isInteger(y)) {
          errors.push(`initialFire[${index}] must have integer "x" and "y" values.`);
        } else if (x < 0 || x >= dims.cols || y < 0 || y >= dims.rows) {
          errors.push(
            `initialFire[${index}] = {x: ${x}, y: ${y}} is outside the ${dims.cols}x${dims.rows} grid ` +
              `(x must be 0-${dims.cols - 1}, y must be 0-${dims.rows - 1}).`,
          );
        }
      });
    }
    return errors;
  }

  function createGrid(cols, rows) {
    return Array.from({ length: cols }, () => new Array(rows).fill(TREE));
  }

  /** Builds the initial grid from a (validated) config. */
  function fromConfig(config) {
    const grid = createGrid(config.dimensions.cols, config.dimensions.rows);
    for (const { x, y } of config.initialFire) grid[x][y] = BURNING;
    return grid;
  }

  /**
   * Computes the next state synchronously: every burning cell turns to ash and
   * spreads to each orthogonal tree neighbour with probability p, decided from
   * the current snapshot so iteration order does not matter.
   */
  function step(grid, p, random = Math.random) {
    const cols = grid.length;
    const rows = cols ? grid[0].length : 0;
    const next = grid.map((column) => column.slice());
    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        if (grid[x][y] !== BURNING) continue;
        next[x][y] = ASH;
        for (const [dx, dy] of NEIGHBOURS) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue;
          if (grid[nx][ny] === TREE && random() < p) next[nx][ny] = BURNING;
        }
      }
    }
    return next;
  }

  function stats(grid) {
    const counts = { trees: 0, burning: 0, ash: 0, total: 0 };
    for (const column of grid) {
      for (const cell of column) {
        counts.total++;
        if (cell === BURNING) counts.burning++;
        else if (cell === ASH) counts.ash++;
        else counts.trees++;
      }
    }
    return counts;
  }

  /** Sets a tree on fire; returns true if the cell changed. */
  function ignite(grid, x, y) {
    if (x < 0 || x >= grid.length || y < 0 || y >= grid[0].length) return false;
    if (grid[x][y] !== TREE) return false;
    grid[x][y] = BURNING;
    return true;
  }

  return { TREE, BURNING, ASH, validateConfig, createGrid, fromConfig, step, stats, ignite };
});

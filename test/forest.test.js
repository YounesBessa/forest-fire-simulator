const test = require('node:test');
const assert = require('node:assert/strict');
const Forest = require('../forest.js');
const config = require('../config.json');

const base = () => ({
  dimensions: { cols: 5, rows: 4 },
  initialFire: [{ x: 2, y: 1 }],
  probabilityOfPropagation: 0.5,
});

test('the bundled config.json is valid', () => {
  assert.deepEqual(Forest.validateConfig(config), []);
});

test('initialFire outside the grid is reported with a clear message', () => {
  const errors = Forest.validateConfig({ ...base(), initialFire: [{ x: 5, y: 0 }, { x: 1, y: -1 }] });
  assert.equal(errors.length, 2);
  assert.match(errors[0], /initialFire\[0\].*outside the 5x4 grid.*x must be 0-4/);
  assert.match(errors[1], /initialFire\[1\]/);
});

test('bad dimensions and probability are rejected', () => {
  const errors = Forest.validateConfig({ dimensions: { cols: 0, rows: 2.5 }, initialFire: [], probabilityOfPropagation: 2 });
  assert.equal(errors.length, 3);
});

test('a burning cell becomes ash and never burns again', () => {
  const grid = Forest.fromConfig(base());
  const next = Forest.step(grid, 0);
  assert.equal(next[2][1], Forest.ASH);
  assert.equal(Forest.stats(next).burning, 0);
  assert.equal(Forest.step(next, 1)[2][1], Forest.ASH);
});

test('with p = 1 fire reaches exactly the 4 orthogonal neighbours', () => {
  const next = Forest.step(Forest.fromConfig(base()), 1);
  const burning = [];
  next.forEach((col, x) => col.forEach((cell, y) => cell === Forest.BURNING && burning.push(`${x},${y}`)));
  assert.deepEqual(burning.sort(), ['1,1', '2,0', '2,2', '3,1']);
});

test('the update is synchronous: new fires do not spread in the same step', () => {
  const grid = Forest.createGrid(5, 1);
  grid[0][0] = Forest.BURNING;
  const next = Forest.step(grid, 1);
  assert.deepEqual(next.map((c) => c[0]), [Forest.ASH, Forest.BURNING, 0, 0, 0]);
});

test('ignite only sets trees on fire and ignores out-of-grid clicks', () => {
  const grid = Forest.createGrid(3, 3);
  assert.equal(Forest.ignite(grid, 1, 1), true);
  assert.equal(Forest.ignite(grid, 1, 1), false);
  assert.equal(Forest.ignite(grid, 3, 0), false);
  assert.deepEqual(Forest.stats(grid), { trees: 8, burning: 1, ash: 0, total: 9 });
});

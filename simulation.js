/* global Forest, loadJSON, createCanvas, frameRate, background, fill, noStroke, rect, noLoop, loop, redraw,
   mouseX, mouseY, mouseIsPressed, width, height */

// p5.js sketch: renders the model from forest.js and wires up the controls.
let config = null;
let configError = null;
let grid = null;
let stepCount = 0;
let running = true;
let cellSize = 10;
let probability = 0.6;
let treeShades = null;

const $ = (id) => document.getElementById(id);

function preload() {
  config = loadJSON(
    'config.json',
    () => {},
    () => {
      configError = ['config.json could not be loaded. Serve the folder over HTTP (see README) and check the JSON syntax.'];
    },
  );
}

function setup() {
  const errors = configError || Forest.validateConfig(config);
  if (errors.length) {
    showErrors(errors);
    noLoop();
    return;
  }

  cellSize = config.resolution || 10;
  probability = config.probabilityOfPropagation;
  const { cols, rows } = config.dimensions;

  // Canvas size is always derived from the grid, never configured separately.
  const canvas = createCanvas(cols * cellSize, rows * cellSize);
  canvas.parent('stage');
  canvas.mousePressed(igniteUnderMouse);

  // A fixed, slightly varied shade per tree so the forest does not look flat.
  treeShades = Array.from({ length: cols }, () =>
    Array.from({ length: rows }, () => Math.floor(Math.random() * 3)),
  );

  setupControls();
  restart();
}

function draw() {
  if (!grid) return;
  if (running) {
    if (stats().burning === 0) {
      setRunning(false);
    } else {
      advance();
    }
  }
  render();
  if (mouseIsPressed) igniteUnderMouse();
}

function render() {
  const { cols, rows } = config.dimensions;
  background(24, 28, 24);
  noStroke();
  const gap = cellSize >= 6 ? 1 : 0;
  for (let x = 0; x < cols; x++) {
    for (let y = 0; y < rows; y++) {
      const cell = grid[x][y];
      if (cell === Forest.BURNING) {
        const flicker = Math.random() * 60;
        fill(240, 90 + flicker, 30);
      } else if (cell === Forest.ASH) {
        fill(82, 82, 86);
      } else {
        const shade = treeShades[x][y];
        fill(54 + shade * 10, 128 + shade * 14, 58 + shade * 6);
      }
      rect(x * cellSize, y * cellSize, cellSize - gap, cellSize - gap, gap ? 2 : 0);
    }
  }
}

function advance() {
  grid = Forest.step(grid, probability);
  stepCount++;
  updateStats();
}

function restart() {
  grid = Forest.fromConfig(config);
  stepCount = 0;
  updateStats();
  setRunning(true);
}

function stats() {
  return Forest.stats(grid);
}

function igniteUnderMouse() {
  if (!grid || mouseX < 0 || mouseY < 0 || mouseX >= width || mouseY >= height) return;
  const x = Math.floor(mouseX / cellSize);
  const y = Math.floor(mouseY / cellSize);
  if (Forest.ignite(grid, x, y)) {
    updateStats();
    if (!running) redraw();
  }
}

function setRunning(value) {
  running = value;
  const button = $('toggle');
  button.textContent = running ? 'Pause' : 'Start';
  button.setAttribute('aria-pressed', String(running));
  $('step').disabled = running;
  updateStats();
}

function setupControls() {
  $('controls').hidden = false;

  $('toggle').addEventListener('click', () => {
    if (!running && stats().burning === 0) restart();
    else setRunning(!running);
  });
  $('step').addEventListener('click', () => {
    if (stats().burning > 0) advance();
  });
  $('restart').addEventListener('click', restart);

  const speed = $('speed');
  speed.value = config.frameRate || 9;
  const applySpeed = () => {
    frameRate(Number(speed.value));
    $('speed-value').textContent = `${speed.value} steps/s`;
  };
  speed.addEventListener('input', applySpeed);
  applySpeed();

  const prob = $('probability');
  prob.value = probability;
  const applyProbability = () => {
    probability = Number(prob.value);
    $('probability-value').textContent = `${Math.round(probability * 100)} %`;
  };
  prob.addEventListener('input', applyProbability);
  applyProbability();

  $('grid-size').textContent = `${config.dimensions.cols} × ${config.dimensions.rows}`;
}

function updateStats() {
  if (!grid) return;
  const s = stats();
  $('stat-step').textContent = stepCount;
  $('stat-trees').textContent = s.trees;
  $('stat-burning').textContent = s.burning;
  $('stat-ash').textContent = s.ash;
  $('stat-burnt-pct').textContent = `${Math.round((s.ash / s.total) * 100)} %`;

  let status;
  if (s.burning === 0) status = stepCount === 0 ? 'No fire yet. Click the forest to start one.' : `Fire is out after ${stepCount} steps.`;
  else status = running ? 'Fire spreading…' : 'Paused';
  $('status').textContent = status;
}

function showErrors(errors) {
  const box = $('error');
  box.hidden = false;
  const list = box.querySelector('ul');
  list.replaceChildren(
    ...errors.map((message) => {
      const li = document.createElement('li');
      li.textContent = message;
      return li;
    }),
  );
}

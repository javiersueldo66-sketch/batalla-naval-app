import { GRID_SIZE, buildFleetQueue } from './config.js';
import { Ship } from './models/Ship.js';
import { placeFleetRandom } from './ai/random-placement.js';
import { LocalGame } from './game/LocalGame.js';
import { buildLabeledBoard, updateBoardView, onBoardClick, onBoardHover } from './ui/board-view.js';

// ---------- Registro del Service Worker (PWA) ----------
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch((err) => console.warn('SW no registrado:', err));
  });
}

// ---------- Navegación entre pantallas ----------
const screens = {
  menu: document.getElementById('screen-menu'),
  placement: document.getElementById('screen-placement'),
  battle: document.getElementById('screen-battle'),
};

function showScreen(name) {
  for (const key in screens) {
    screens[key].classList.toggle('screen--active', key === name);
  }
}

// ---------- Estado de la partida actual ----------
let game = null;

// ---------- Tableros (DOM) ----------
const placementBoardEl = buildLabeledBoard(GRID_SIZE);
document.getElementById('placement-board-container').appendChild(placementBoardEl.wrap);

const playerBoardEl = buildLabeledBoard(GRID_SIZE);
document.getElementById('player-board-container').appendChild(playerBoardEl.wrap);

const enemyBoardEl = buildLabeledBoard(GRID_SIZE);
document.getElementById('enemy-board-container').appendChild(enemyBoardEl.wrap);

// ======================================================
//  MENÚ
// ======================================================
document.getElementById('btn-vs-ai').addEventListener('click', () => {
  startNewLocalGame();
  showScreen('placement');
});

// ======================================================
//  COLOCACIÓN DE FLOTA
// ======================================================
let fleetQueue = [];
let currentShipIndex = 0;
let orientation = 'H';
let hoveredCells = [];

function startNewLocalGame() {
  game = new LocalGame();
  fleetQueue = buildFleetQueue();
  currentShipIndex = 0;
  orientation = 'H';
  renderFleetList();
  updatePlacementStatus();
  updateBoardView(placementBoardEl.cellRefs, game.playerBoard, { revealShips: true });
  document.getElementById('btn-start-battle').disabled = true;
}

function renderFleetList() {
  const list = document.getElementById('fleet-list');
  list.innerHTML = '';
  fleetQueue.forEach(({ name, size }, i) => {
    const li = document.createElement('li');
    li.className = 'fleet-list__item';
    if (i < currentShipIndex) li.classList.add('fleet-list__item--placed');
    if (i === currentShipIndex) li.classList.add('fleet-list__item--current');
    li.innerHTML = `<span class="ship-chip ship-chip--${size}"></span> ${name} (${size}) ${
      i < currentShipIndex ? '✓' : ''
    }`;
    list.appendChild(li);
  });
}

function updatePlacementStatus() {
  const label = document.getElementById('placement-current');
  if (currentShipIndex >= fleetQueue.length) {
    label.textContent = '¡Flota completa! Podés empezar la batalla.';
  } else {
    const { name, size } = fleetQueue[currentShipIndex];
    label.textContent = `Colocando: ${name} (${size}) — orientación: ${orientation === 'H' ? 'Horizontal' : 'Vertical'}`;
  }
}

function clearHoverPreview() {
  for (const btn of hoveredCells) {
    btn.classList.remove('cell--preview-valid', 'cell--preview-invalid');
  }
  hoveredCells = [];
}

function showHoverPreview(row, col) {
  clearHoverPreview();
  if (currentShipIndex >= fleetQueue.length) return;
  const { size } = fleetQueue[currentShipIndex];
  const cells = game.playerBoard.cellsFor(row, col, size, orientation);
  const valid = game.playerBoard.canPlaceShip(row, col, size, orientation);
  for (const { row: r, col: c } of cells) {
    if (!game.playerBoard.inBounds(r, c)) continue;
    const btn = placementBoardEl.cellRefs[r * GRID_SIZE + c];
    btn.classList.add(valid ? 'cell--preview-valid' : 'cell--preview-invalid');
    hoveredCells.push(btn);
  }
}

onBoardHover(
  placementBoardEl.wrap,
  (row, col) => showHoverPreview(row, col),
  () => clearHoverPreview()
);

onBoardClick(placementBoardEl.wrap, (row, col) => {
  if (currentShipIndex >= fleetQueue.length) return;
  const { name, size } = fleetQueue[currentShipIndex];
  const ship = new Ship(name, size);
  const placed = game.playerBoard.placeShip(ship, row, col, orientation);
  if (!placed) return;

  currentShipIndex++;
  clearHoverPreview();
  renderFleetList();
  updatePlacementStatus();
  updateBoardView(placementBoardEl.cellRefs, game.playerBoard, { revealShips: true });
  document.getElementById('btn-start-battle').disabled = currentShipIndex < fleetQueue.length;
  if (currentShipIndex < fleetQueue.length) showHoverPreview(row, col);
});

function toggleOrientation() {
  orientation = orientation === 'H' ? 'V' : 'H';
  updatePlacementStatus();
}

document.getElementById('btn-rotate').addEventListener('click', toggleOrientation);
document.addEventListener('keydown', (e) => {
  if (screens.placement.classList.contains('screen--active') && (e.key === 'r' || e.key === 'R')) {
    toggleOrientation();
  }
});

document.getElementById('btn-random-placement').addEventListener('click', () => {
  placeFleetRandom(game.playerBoard);
  currentShipIndex = fleetQueue.length;
  clearHoverPreview();
  renderFleetList();
  updatePlacementStatus();
  updateBoardView(placementBoardEl.cellRefs, game.playerBoard, { revealShips: true });
  document.getElementById('btn-start-battle').disabled = false;
});

document.getElementById('btn-reset-placement').addEventListener('click', () => {
  game.playerBoard.removeAllShips();
  currentShipIndex = 0;
  clearHoverPreview();
  renderFleetList();
  updatePlacementStatus();
  updateBoardView(placementBoardEl.cellRefs, game.playerBoard, { revealShips: true });
  document.getElementById('btn-start-battle').disabled = true;
});

document.getElementById('btn-start-battle').addEventListener('click', () => {
  if (!game.startBattle()) return;
  document.getElementById('battle-log').innerHTML = '';
  refreshBattleBoards();
  updateTurnIndicator();
  showScreen('battle');
});

document.getElementById('btn-back-to-menu-placement').addEventListener('click', () => showScreen('menu'));

// ======================================================
//  BATALLA
// ======================================================
function refreshBattleBoards() {
  updateBoardView(playerBoardEl.cellRefs, game.playerBoard, { revealShips: true });
  updateBoardView(enemyBoardEl.cellRefs, game.aiBoard, { revealShips: false });
}

function updateTurnIndicator() {
  const el = document.getElementById('turn-indicator');
  if (game.status === 'finished') {
    el.textContent = game.winner === 'player' ? '¡Ganaste! 🎉' : 'La IA ganó 💥';
  } else {
    el.textContent = game.turn === 'player' ? 'Tu turno — elegí una celda enemiga' : 'Turno de la IA…';
  }
  el.classList.toggle('turn-indicator--ai', game.turn === 'ai' && game.status === 'battle');
}

function logEntry({ actor, row, col, result, shipName }) {
  const list = document.getElementById('battle-log');
  const li = document.createElement('li');
  const coord = `${String.fromCharCode(65 + col)}${row + 1}`;
  const who = actor === 'player' ? 'Vos' : 'IA';
  const resultText =
    result === 'sunk' ? `hundió ${shipName}` : result === 'hit' ? 'impacto' : result === 'miss' ? 'agua' : 'ya jugada';
  li.className = `battle-log__item battle-log__item--${result}`;
  li.textContent = `${who} → ${coord}: ${resultText}`;
  list.prepend(li);
}

function checkGameOver() {
  if (game.status !== 'finished') return false;
  updateTurnIndicator();
  const title = document.getElementById('gameover-title');
  const subtitle = document.getElementById('gameover-subtitle');
  if (game.winner === 'player') {
    title.textContent = '¡Victoria! 🏆';
    subtitle.textContent = 'Hundiste toda la flota enemiga.';
  } else {
    title.textContent = 'Derrota 💥';
    subtitle.textContent = 'La IA hundió toda tu flota.';
  }
  document.getElementById('modal-gameover').classList.add('modal-overlay--visible');
  return true;
}

onBoardClick(enemyBoardEl.wrap, (row, col) => {
  if (game.status !== 'battle' || game.turn !== 'player') return;
  const outcome = game.playerAttack(row, col);
  if (!outcome || outcome.result === 'already') return;

  logEntry({ actor: 'player', row, col, result: outcome.result, shipName: outcome.ship?.name });
  refreshBattleBoards();
  updateTurnIndicator();

  if (checkGameOver()) return;
  if (game.turn === 'ai') setTimeout(runAiTurn, 600);
});

function runAiTurn() {
  if (game.status !== 'battle' || game.turn !== 'ai') return;
  const outcome = game.aiAttack();
  logEntry({ actor: 'ai', row: outcome.row, col: outcome.col, result: outcome.result, shipName: outcome.ship?.name });
  refreshBattleBoards();
  updateTurnIndicator();

  if (checkGameOver()) return;
  if (game.turn === 'ai') setTimeout(runAiTurn, 700); // la IA sigue si volvió a acertar
}

document.getElementById('btn-back-to-menu-battle').addEventListener('click', () => showScreen('menu'));

// ======================================================
//  MODAL FIN DE PARTIDA
// ======================================================
document.getElementById('btn-play-again').addEventListener('click', () => {
  document.getElementById('modal-gameover').classList.remove('modal-overlay--visible');
  startNewLocalGame();
  showScreen('placement');
});

document.getElementById('btn-modal-menu').addEventListener('click', () => {
  document.getElementById('modal-gameover').classList.remove('modal-overlay--visible');
  showScreen('menu');
});

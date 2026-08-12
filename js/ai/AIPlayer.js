import { GRID_SIZE } from '../config.js';
import { placeFleetRandom } from './random-placement.js';

// IA con estrategia "hunt/target": dispara al azar hasta acertar; al acertar
// pasa a modo "caza" probando las celdas vecinas, y si logra dos impactos en
// línea prioriza seguir esa línea antes que explorar perpendicular.
export class AIPlayer {
  constructor() {
    this.tried = new Set();
    this.queue = []; // celdas candidatas pendientes de probar
    this.currentShipHits = []; // impactos del barco que se está persiguiendo
  }

  placeFleet(board) {
    placeFleetRandom(board);
  }

  key(row, col) {
    return `${row},${col}`;
  }

  isValid(row, col) {
    return row >= 0 && row < GRID_SIZE && col >= 0 && col < GRID_SIZE && !this.tried.has(this.key(row, col));
  }

  chooseTarget() {
    while (this.queue.length) {
      const { row, col } = this.queue.shift();
      if (this.isValid(row, col)) return { row, col };
    }
    let row, col;
    do {
      row = Math.floor(Math.random() * GRID_SIZE);
      col = Math.floor(Math.random() * GRID_SIZE);
    } while (this.tried.has(this.key(row, col)));
    return { row, col };
  }

  registerResult(row, col, result) {
    this.tried.add(this.key(row, col));

    if (result === 'sunk') {
      this.currentShipHits = [];
      this.queue = [];
      return;
    }

    if (result === 'hit') {
      this.currentShipHits.push({ row, col });
      if (this.currentShipHits.length >= 2) {
        // Ya tenemos dirección: priorizar continuar la línea (adelante y atrás)
        const a = this.currentShipHits[this.currentShipHits.length - 2];
        const b = this.currentShipHits[this.currentShipHits.length - 1];
        const dr = b.row - a.row;
        const dc = b.col - a.col;
        const first = this.currentShipHits[0];
        const forward = { row: b.row + dr, col: b.col + dc };
        const backward = { row: first.row - dr, col: first.col - dc };
        this.queue = [forward, backward, ...this.queue];
      } else {
        const { row: r, col: c } = { row, col };
        this.queue.push(
          { row: r - 1, col: c },
          { row: r + 1, col: c },
          { row: r, col: c - 1 },
          { row: r, col: c + 1 }
        );
      }
    }
  }

  attack(board) {
    const { row, col } = this.chooseTarget();
    const result = board.receiveAttack(row, col);
    this.registerResult(row, col, result.result);
    return { row, col, ...result };
  }
}

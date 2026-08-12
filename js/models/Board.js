import { GRID_SIZE } from '../config.js';

export const CellState = {
  EMPTY: 'empty',
  SHIP: 'ship',
  HIT: 'hit',
  MISS: 'miss',
  SUNK: 'sunk',
};

export class Board {
  constructor(size = GRID_SIZE) {
    this.size = size;
    this.grid = Array.from({ length: size }, () =>
      Array.from({ length: size }, () => ({ state: CellState.EMPTY, shipId: null }))
    );
    this.ships = [];
  }

  inBounds(row, col) {
    return row >= 0 && row < this.size && col >= 0 && col < this.size;
  }

  // Calcula las celdas que ocuparía un barco de `size` arrancando en (row,col)
  // con orientación 'H' (horizontal, crece en columnas) o 'V' (vertical, crece en filas).
  cellsFor(row, col, size, orientation) {
    const cells = [];
    for (let i = 0; i < size; i++) {
      const r = orientation === 'V' ? row + i : row;
      const c = orientation === 'H' ? col + i : col;
      cells.push({ row: r, col: c });
    }
    return cells;
  }

  // Regla: los barcos no pueden superponerse ni tocarse (ni siquiera en diagonal).
  canPlaceShip(row, col, size, orientation) {
    const cells = this.cellsFor(row, col, size, orientation);
    for (const { row: r, col: c } of cells) {
      if (!this.inBounds(r, c)) return false;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (this.inBounds(nr, nc) && this.grid[nr][nc].state === CellState.SHIP) {
            return false;
          }
        }
      }
    }
    return true;
  }

  placeShip(ship, row, col, orientation) {
    if (!this.canPlaceShip(row, col, ship.size, orientation)) return false;
    const cells = this.cellsFor(row, col, ship.size, orientation);
    for (const { row: r, col: c } of cells) {
      this.grid[r][c] = { state: CellState.SHIP, shipId: ship.id };
    }
    ship.cells = cells;
    ship.orientation = orientation;
    this.ships.push(ship);
    return true;
  }

  removeAllShips() {
    this.grid = Array.from({ length: this.size }, () =>
      Array.from({ length: this.size }, () => ({ state: CellState.EMPTY, shipId: null }))
    );
    this.ships = [];
  }

  receiveAttack(row, col) {
    const cell = this.grid[row][col];
    if (cell.state === CellState.HIT || cell.state === CellState.MISS || cell.state === CellState.SUNK) {
      return { result: 'already' };
    }
    if (cell.state === CellState.SHIP) {
      cell.state = CellState.HIT;
      const ship = this.ships.find((s) => s.id === cell.shipId);
      ship.registerHit(row, col);
      if (ship.isSunk()) {
        for (const { row: r, col: c } of ship.cells) {
          this.grid[r][c].state = CellState.SUNK;
        }
        return { result: 'sunk', ship };
      }
      return { result: 'hit', ship };
    }
    cell.state = CellState.MISS;
    return { result: 'miss' };
  }

  allSunk() {
    return this.ships.length > 0 && this.ships.every((s) => s.isSunk());
  }
}

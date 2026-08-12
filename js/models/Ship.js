let idCounter = 0;

export class Ship {
  constructor(name, size) {
    this.id = `ship-${++idCounter}`;
    this.name = name;
    this.size = size;
    this.orientation = null; // 'H' | 'V'
    this.cells = []; // [{row, col}, ...] ocupadas en el tablero
    this.hits = new Set(); // claves "row,col" impactadas
  }

  registerHit(row, col) {
    this.hits.add(`${row},${col}`);
  }

  isSunk() {
    return this.hits.size >= this.size;
  }
}

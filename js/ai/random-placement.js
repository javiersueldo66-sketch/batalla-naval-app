import { GRID_SIZE, buildFleetQueue } from '../config.js';
import { Ship } from '../models/Ship.js';

// Coloca toda la flota al azar en un tablero vacío, respetando las reglas
// de canPlaceShip (sin superposición ni contacto). La usan tanto la IA
// como el botón "Colocar flota al azar" del jugador.
export function placeFleetRandom(board) {
  board.removeAllShips();
  for (const { name, size } of buildFleetQueue()) {
    let placed = false;
    while (!placed) {
      const orientation = Math.random() < 0.5 ? 'H' : 'V';
      const row = Math.floor(Math.random() * GRID_SIZE);
      const col = Math.floor(Math.random() * GRID_SIZE);
      const ship = new Ship(name, size);
      placed = board.placeShip(ship, row, col, orientation);
    }
  }
}

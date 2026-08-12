// Configuración central del juego: tamaño de grilla y flota.
// Cambiar acá impacta tablero, IA y validaciones — una sola fuente de verdad.

export const GRID_SIZE = 12;

// size = casilleros que ocupa, count = cuántos barcos de ese tipo hay
export const FLEET_CONFIG = [
  { name: 'Portaaviones', size: 6, count: 1 },
  { name: 'Acorazado', size: 5, count: 2 },
  { name: 'Crucero', size: 4, count: 3 },
  { name: 'Destructor', size: 2, count: 4 },
  { name: 'Submarino', size: 1, count: 5 },
];

export const TOTAL_SHIPS = FLEET_CONFIG.reduce((sum, f) => sum + f.count, 0);
export const TOTAL_SHIP_CELLS = FLEET_CONFIG.reduce((sum, f) => sum + f.size * f.count, 0);

// Expande FLEET_CONFIG a una lista plana [{name, size}, ...] ordenada de mayor a menor.
// Se usa tanto para la colocación manual (jugador) como aleatoria (IA / botón azar).
export function buildFleetQueue() {
  const queue = [];
  for (const { name, size, count } of FLEET_CONFIG) {
    for (let i = 0; i < count; i++) queue.push({ name, size });
  }
  return queue.sort((a, b) => b.size - a.size);
}

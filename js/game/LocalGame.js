import { Board } from '../models/Board.js';
import { AIPlayer } from '../ai/AIPlayer.js';

// Orquesta una partida local: jugador humano vs IA.
// Fases: 'placement' (el jugador coloca su flota) -> 'battle' -> 'finished'.
export class LocalGame {
  constructor() {
    this.playerBoard = new Board();
    this.aiBoard = new Board();
    this.ai = new AIPlayer();
    this.ai.placeFleet(this.aiBoard);

    this.status = 'placement';
    this.turn = 'player';
    this.winner = null;
    this.log = [];
  }

  startBattle() {
    if (this.playerBoard.ships.length === 0) return false;
    this.status = 'battle';
    this.turn = 'player';
    return true;
  }

  addLog(entry) {
    this.log.push(entry);
  }

  playerAttack(row, col) {
    if (this.status !== 'battle' || this.turn !== 'player') return null;
    const outcome = this.aiBoard.receiveAttack(row, col);
    if (outcome.result === 'already') return outcome;

    this.addLog({ actor: 'player', row, col, result: outcome.result, shipName: outcome.ship?.name });

    if (this.aiBoard.allSunk()) {
      this.status = 'finished';
      this.winner = 'player';
    } else if (outcome.result === 'miss') {
      this.turn = 'ai';
    }
    return outcome;
  }

  aiAttack() {
    if (this.status !== 'battle' || this.turn !== 'ai') return null;
    const outcome = this.ai.attack(this.playerBoard);

    this.addLog({ actor: 'ai', row: outcome.row, col: outcome.col, result: outcome.result, shipName: outcome.ship?.name });

    if (this.playerBoard.allSunk()) {
      this.status = 'finished';
      this.winner = 'ai';
    } else if (outcome.result === 'miss') {
      this.turn = 'player';
    }
    return outcome;
  }
}

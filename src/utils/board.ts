import { Board, CELL_STATE, Ship } from '../models/index.js';

const BOARD_SIZE = 10;

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array(BOARD_SIZE).fill(CELL_STATE.EMPTY)
  );
}

export function populateBoardWithShips(ships: Ship[]): Board {
  const board = createEmptyBoard();

  for (const ship of ships) {
    const { x, y } = ship.position;

    for (let i = 0; i < ship.length; i++) {
      if (ship.direction) {
        if (y + i < BOARD_SIZE) {
          board[y + i][x] = CELL_STATE.SHIP;
        }
      } else {
        if (x + i < BOARD_SIZE) {
          board[y][x + i] = CELL_STATE.SHIP;
        }
      }
    }
  }

  return board;
}

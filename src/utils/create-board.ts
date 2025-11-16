import { Board, CELL_STATE } from '../models/index.js';

const BOARD_SIZE = 10;

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array(BOARD_SIZE).fill(CELL_STATE.EMPTY)
  );
}

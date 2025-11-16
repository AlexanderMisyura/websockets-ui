import { Ship, Board, CELL_STATE } from '../models/index.js';

const BOARD_SIZE = 10;

function isValid(x: number, y: number): boolean {
  return x >= 0 && x < BOARD_SIZE && y >= 0 && y < BOARD_SIZE;
}

export function findShipByCoords(
  ships: Ship[],
  x: number,
  y: number
): Ship | null {
  for (const ship of ships) {
    const { position, direction, length } = ship;

    for (let i = 0; i < length; i++) {
      const shipX = position.x + (direction ? 0 : i);
      const shipY = position.y + (direction ? i : 0);
      if (shipX === x && shipY === y) {
        return ship;
      }
    }
  }

  return null;
}

export function isShipKilled(ship: Ship, board: Board): boolean {
  const { position, direction, length } = ship;

  for (let i = 0; i < length; i++) {
    const shipX = position.x + (direction ? 0 : i);
    const shipY = position.y + (direction ? i : 0);

    if (board[shipY][shipX] !== CELL_STATE.HIT) {
      return false;
    }
  }

  return true;
}

export function markAroundKilledShip(
  ship: Ship,
  board: Board
): { x: number; y: number }[] {
  const { position, direction, length } = ship;
  const markedCells: { x: number; y: number }[] = [];

  const xStart = position.x - 1;
  const yStart = position.y - 1;

  const xEnd = position.x + (direction ? 1 : length);
  const yEnd = position.y + (direction ? length : 1);

  for (let y = yStart; y <= yEnd; y++) {
    for (let x = xStart; x <= xEnd; x++) {
      if (isValid(x, y) && board[y][x] === CELL_STATE.EMPTY) {
        board[y][x] = CELL_STATE.MISS;
        markedCells.push({ x, y });
      }
    }
  }

  return markedCells;
}

export function isGameWon(
  opponentShips: Ship[],
  opponentBoard: Board
): boolean {
  if (opponentShips.length === 0) {
    return false;
  }

  for (const ship of opponentShips) {
    if (!isShipKilled(ship, opponentBoard)) {
      return false;
    }
  }
  return true;
}

export function findRandomValidShot(
  board: Board
): { x: number; y: number } | null {
  const validShots: { x: number; y: number }[] = [];

  board.forEach((row, y) => {
    row.forEach((cell, x) => {
      if (cell === CELL_STATE.EMPTY || cell === CELL_STATE.SHIP) {
        validShots.push({ x, y });
      }
    });
  });

  if (validShots.length === 0) {
    return null;
  }

  const randomIndex = Math.floor(Math.random() * validShots.length);
  return validShots[randomIndex];
}

import { WebSocket } from 'ws';
import { dbGames, dbConnections, dbPlayers } from '../database/index.js';
import { CELL_STATE, Game, Ship } from '../models/index.js';
import { broadcastWinners, sendResponse } from '../utils/send-messages.js';
import { populateBoardWithShips } from '../utils/board.js';
import { getPlayerByWs } from '../utils/get-player-by-ws.js';
import {
  findRandomValidShot,
  findShipByCoords,
  isGameWon,
  isShipKilled,
  markAroundKilledShip,
} from '../utils/gameplay.js';

interface AddShipsData {
  gameId: string;
  ships: Ship[];
  indexPlayer: string;
}

interface AttackData {
  gameId: string;
  x: number;
  y: number;
  indexPlayer: string;
}

interface RandomAttackData {
  gameId: string;
  indexPlayer: string;
}

export function handleAddShips(ws: WebSocket, data: AddShipsData) {
  const { gameId, ships, indexPlayer } = data;

  const player = getPlayerByWs(ws);
  if (!player || player.playerId !== indexPlayer) {
    console.error('Unauthorized ships placement attempt.');
    return;
  }

  const game = dbGames.get(gameId);

  if (!game) {
    console.error(`Game not found: ${gameId}`);
    return;
  }

  const playerInGame = game.players.find((p) => p.playerId === indexPlayer);

  if (!playerInGame) {
    console.error(`Player ${indexPlayer} not found in game ${gameId}`);
    return;
  }

  if (playerInGame.ships.length > 0) {
    console.warn(`Player ${player.name} tried to add ships twice.`);
    return;
  }

  playerInGame.ships = ships;
  playerInGame.board = populateBoardWithShips(ships);

  console.log(
    `Player ${player.name} (ID: ${indexPlayer}) added ships to game ${gameId}.`
  );

  const opponent = game.players.find(
    (player) => player.playerId !== indexPlayer
  );

  if (opponent && opponent.ships.length > 0) {
    console.log(`All players ready. Starting game ${gameId}.`);
    startGame(game);
  } else {
    console.log(`Waiting for opponent in game ${gameId}...`);
  }
}

export function handleAttack(ws: WebSocket, data: AttackData) {
  const { gameId, x, y, indexPlayer } = data;

  const game = dbGames.get(gameId);

  if (!game) {
    return;
  }

  if (game.currentPlayerId !== indexPlayer) {
    console.warn(`Player ${indexPlayer} attacked out of turn.`);
    return;
  }

  const attacker = game.players.find((p) => p.playerId === indexPlayer)!;
  const opponent = game.players.find((p) => p.playerId !== indexPlayer)!;
  const opponentWs = dbConnections.get(opponent.playerId)!;

  const cell = opponent.board[y][x];
  let status: 'miss' | 'shot' | 'killed' = 'miss';
  let changeTurn = true;

  if (cell === CELL_STATE.EMPTY) {
    opponent.board[y][x] = CELL_STATE.MISS;
    status = 'miss';
    changeTurn = true;
  } else if (cell === CELL_STATE.SHIP) {
    opponent.board[y][x] = CELL_STATE.HIT;
    changeTurn = false;

    const hitShip = findShipByCoords(opponent.ships, x, y)!;
    if (isShipKilled(hitShip, opponent.board)) {
      status = 'killed';
    } else {
      status = 'shot';
    }
  } else {
    status = 'miss';
    changeTurn = true;
  }

  const attackResponse = {
    position: { x, y },
    currentPlayer: attacker.playerId,
    status,
  };
  sendResponse(ws, 'attack', attackResponse);
  sendResponse(opponentWs, 'attack', attackResponse);

  if (status === 'killed') {
    const killedShip = findShipByCoords(opponent.ships, x, y)!;
    const aroundCells = markAroundKilledShip(killedShip, opponent.board);

    for (const pos of aroundCells) {
      const missResponse = {
        position: pos,
        currentPlayer: attacker.playerId,
        status: 'miss',
      };
      sendResponse(ws, 'attack', missResponse);
      sendResponse(opponentWs, 'attack', missResponse);
    }

    if (isGameWon(opponent.ships, opponent.board)) {
      finishGame(game, attacker.playerId);
      return;
    }
  }

  if (changeTurn) {
    game.currentPlayerId = opponent.playerId;
  }

  const turnData = { currentPlayer: game.currentPlayerId };
  sendResponse(ws, 'turn', turnData);
  sendResponse(opponentWs, 'turn', turnData);
}

export function handleRandomAttack(ws: WebSocket, data: RandomAttackData) {
  const { gameId, indexPlayer } = data;

  const game = dbGames.get(gameId);
  if (!game || game.currentPlayerId !== indexPlayer) return;

  const opponent = game.players.find((p) => p.playerId !== indexPlayer)!;

  const shot = findRandomValidShot(opponent.board);
  if (!shot) {
    return;
  }

  handleAttack(ws, { ...data, x: shot.x, y: shot.y });
}

function startGame(game: Game) {
  const [player1, player2] = game.players;

  const ws1 = dbConnections.get(player1.playerId);
  const ws2 = dbConnections.get(player2.playerId);

  if (
    !ws1 ||
    !ws2 ||
    ws1.readyState !== WebSocket.OPEN ||
    ws2.readyState !== WebSocket.OPEN
  ) {
    console.error('One or both players disconnected before game start.');
    dbGames.delete(game.gameId);
    return;
  }

  sendResponse(ws1, 'start_game', {
    ships: player1.ships,
    currentPlayerIndex: player1.playerId,
  });

  sendResponse(ws2, 'start_game', {
    ships: player2.ships,
    currentPlayerIndex: player2.playerId,
  });

  const firstTurnPlayer = game.players[Math.floor(Math.random() * 2)];
  game.currentPlayerId = firstTurnPlayer.playerId;
  console.log(
    `First turn goes to: ${firstTurnPlayer.name} (ID: ${firstTurnPlayer.playerId})`
  );

  const turnData = { currentPlayer: game.currentPlayerId };
  sendResponse(ws1, 'turn', turnData);
  sendResponse(ws2, 'turn', turnData);
}

function finishGame(game: Game, winnerId: string) {
  console.log(`Game ${game.gameId} finished. Winner: ${winnerId}`);

  const winnerAccount = dbPlayers.get(winnerId);

  if (winnerAccount) {
    winnerAccount.wins += 1;
    dbPlayers.set(winnerId, winnerAccount);
  }

  const finishData = { winPlayer: winnerId };
  for (const player of game.players) {
    const ws = dbConnections.get(player.playerId);

    if (ws && ws.readyState === WebSocket.OPEN) {
      sendResponse(ws, 'finish', finishData);
    }
  }

  dbGames.delete(game.gameId);

  broadcastWinners();
}

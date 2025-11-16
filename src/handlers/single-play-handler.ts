import { WebSocket } from 'ws';
import { randomUUID } from 'node:crypto';
import { dbGames } from '../database/index.js';
import { Game } from '../models/index.js';
import { sendResponse } from '../utils/send-messages.js';
import { getPlayerByWs, createBot } from '../utils/player.js';

export function handleSinglePlay(ws: WebSocket) {
  const player = getPlayerByWs(ws);

  if (!player) {
    return;
  }

  player.ws = ws;

  const botPlayer = createBot();

  const newGame: Game = {
    gameId: randomUUID(),
    players: [player, botPlayer],
    currentPlayerId: '',
  };

  dbGames.set(newGame.gameId, newGame);

  console.log(
    `Single-player game ${newGame.gameId} created for ${player.name}.`
  );

  sendResponse(ws, 'create_game', {
    idGame: newGame.gameId,
    idPlayer: player.playerId,
  });
}

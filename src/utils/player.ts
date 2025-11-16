import { WebSocket } from 'ws';
import { dbConnectionsToClient, dbPlayers } from '../database/index.js';
import { PlayerConnected, Ship } from '../models/index.js';
import { createEmptyBoard, populateBoardWithShips } from './board.js';
import { sendResponse } from './send-messages.js';
import { BOT_NAME, BOT_ID } from '../constants/bot.js';

export function getPlayerByWs(ws: WebSocket): PlayerConnected | null {
  const playerId = dbConnectionsToClient.get(ws);

  if (!playerId) {
    sendResponse(ws, 'reg', {
      error: true,
      errorText: 'Player is not registered. Please register first.',
    });

    console.error('Error: WS connection not associated with any player.');

    return null;
  }

  const playerAccount = dbPlayers.get(playerId);
  if (!playerAccount) {
    console.error(`Error: Player ID ${playerId} not found in playersDB.`);
    return null;
  }

  const player: PlayerConnected = {
    playerId: playerAccount.id,
    name: playerAccount.name,
    ships: [],
    board: createEmptyBoard(),
  };

  return player;
}

export function createBot(): PlayerConnected {
  const botShips: Ship[] = [
    { type: 'huge', length: 4, direction: false, position: { x: 0, y: 0 } },
    { type: 'large', length: 3, direction: false, position: { x: 0, y: 2 } },
    { type: 'large', length: 3, direction: false, position: { x: 0, y: 4 } },
    { type: 'medium', length: 2, direction: false, position: { x: 0, y: 6 } },
    { type: 'medium', length: 2, direction: false, position: { x: 3, y: 6 } },
    { type: 'medium', length: 2, direction: false, position: { x: 6, y: 6 } },
    { type: 'small', length: 1, direction: false, position: { x: 0, y: 8 } },
    { type: 'small', length: 1, direction: false, position: { x: 2, y: 8 } },
    { type: 'small', length: 1, direction: false, position: { x: 4, y: 8 } },
    { type: 'small', length: 1, direction: false, position: { x: 6, y: 8 } },
  ];

  const botBoard = populateBoardWithShips(botShips);

  return {
    playerId: BOT_ID,
    name: BOT_NAME,
    ships: botShips,
    board: botBoard,
    isBot: true,
  };
}

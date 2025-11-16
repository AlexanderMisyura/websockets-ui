import { WebSocket } from 'ws';
import { dbConnectionsToClient, dbPlayers } from '../database/index.js';
import { PlayerConnected } from '../models/index.js';
import { createEmptyBoard } from './create-board.js';
import { sendResponse } from './send-messages.js';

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

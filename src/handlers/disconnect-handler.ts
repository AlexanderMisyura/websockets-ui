import { WebSocket } from 'ws';
import {
  dbConnections,
  dbConnectionsToClient,
  dbRooms,
  dbGames,
} from '../database/index.js';
import { broadcastRooms } from '../utils/send-messages.js';

export function handleDisconnect(ws: WebSocket) {
  const playerId = dbConnectionsToClient.get(ws);
  if (!playerId) {
    return;
  }

  dbConnections.delete(playerId);
  dbConnectionsToClient.delete(ws);

  console.log(`Player ${playerId} disconnected and removed from clients.`);

  const roomKey = [...dbRooms.keys()].find(
    (key) => dbRooms.get(key)?.player.playerId === playerId
  );
  if (roomKey) {
    dbRooms.delete(roomKey);

    console.log(`Room ${roomKey} was deleted due to player disconnect.`);

    broadcastRooms();
  }

  const gameKey = [...dbGames.keys()].find((key) =>
    dbGames.get(key)?.players.some((player) => player.playerId === playerId)
  );
  if (gameKey) {
    const game = dbGames.get(gameKey)!;
    const remainingPlayer = game.players.find((p) => p.playerId !== playerId);

    if (remainingPlayer) {
      console.log(`Game ${gameKey} was deleted due to player disconnect.`);
    }

    dbGames.delete(gameKey);
  }
}

import { WebSocket } from 'ws';
import { randomUUID } from 'node:crypto';
import { dbRooms, dbGames, dbConnectionsToClient } from '../database/index.js';
import { Game, Room } from '../models/index.js';
import { sendResponse, broadcastRooms } from '../utils/send-messages.js';
import { getPlayerByWs } from '../utils/get-player-by-ws.js';

export function handleRoomCreate(ws: WebSocket) {
  const player = getPlayerByWs(ws);

  if (!player) {
    return;
  }

  if (dbRooms.has(player.playerId)) {
    sendResponse(ws, 'create_game', {
      error: true,
      errorText: 'You are already in a room.',
    });

    return;
  }

  const newRoom: Room = {
    roomId: randomUUID(),
    player: player,
  };

  dbRooms.set(newRoom.roomId, newRoom);

  console.log(
    `Player ${player.name} (ID: ${player.playerId}) created Room ${newRoom.roomId}`
  );

  broadcastRooms();
}

export function handleRoomJoin(ws: WebSocket, roomId: string) {
  const player2 = getPlayerByWs(ws);

  if (!player2) {
    return;
  }

  const room = dbRooms.get(roomId);

  if (!room) {
    sendResponse(ws, 'create_game', {
      error: true,
      errorText: 'Room not found or already full.',
    });
    return;
  }

  const player1 = room.player;

  if (player1.playerId === player2.playerId) {
    return;
  }

  dbRooms.delete(roomId);
  console.log(`Player ${player2.name} joined Room ${roomId}. Removing room.`);

  const newGame: Game = {
    gameId: roomId,
    players: [player1, player2],
    currentPlayerId: '',
  };

  dbGames.set(newGame.gameId, newGame);

  console.log(
    `Game ${newGame.gameId} created for ${player1.name} and ${player2.name}.`
  );

  const player1Ws = [...dbConnectionsToClient.entries()].find(
    ([, id]) => id === player1.playerId
  )?.[0];

  if (player1Ws && player1Ws.readyState === WebSocket.OPEN) {
    sendResponse(player1Ws, 'create_game', {
      idGame: newGame.gameId,
      idPlayer: player1.playerId,
    });
  }

  sendResponse(ws, 'create_game', {
    idGame: newGame.gameId,
    idPlayer: player2.playerId,
  });

  broadcastRooms();
}

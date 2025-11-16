import { WebSocket } from 'ws';

import { dbConnections, dbPlayers, dbRooms } from '../database/index.js';

export function sendResponse(ws: WebSocket, type: string, data: object) {
  if (ws.readyState === WebSocket.OPEN) {
    const message = createMessage(type, data);
    ws.send(message);
  }
}

function createMessage(type: string, data: object) {
  const payload = {
    type,
    data: JSON.stringify(data),
    id: 0,
  };

  return JSON.stringify(payload);
}

export function broadcastAll(type: string, data: object) {
  const message = createMessage(type, data);

  dbConnections.forEach((ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(message);
    }
  });
}

export function broadcastRooms(ws?: WebSocket) {
  const rooms = [...dbRooms.values()];

  const roomsData = rooms.map((room) => {
    const player = dbPlayers.get(room.player.playerId);

    return {
      roomId: room.roomId,
      roomUsers: [
        {
          playerId: player?.id || 'PlayerId',
          name: player?.name || 'PlayerName',
        },
      ],
    };
  });

  const message = createMessage('update_room', roomsData);

  if (ws) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(message);
    }
  } else {
    dbConnections.forEach((ws) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(message);
      }
    });
  }
}

export function broadcastWinners(ws?: WebSocket) {
  const players = [...dbPlayers.values()];

  const winnersData = players
    .toSorted((a, b) => b.wins - a.wins)
    .map((player) => {
      return {
        name: player.name,
        wins: player.wins,
      };
    });

  const message = createMessage('update_winners', winnersData);

  if (ws) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(message);
    }
  } else {
    dbConnections.forEach((ws) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(message);
      }
    });
  }
}

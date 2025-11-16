import { WebSocket } from 'ws';

import { dbConnections, dbPlayers, dbRooms } from '../database/index.js';

export function sendResponse(ws: WebSocket, type: string, data: object) {
  const message = JSON.stringify({ type, data: JSON.stringify(data) });

  if (ws.readyState === WebSocket.OPEN) {
    ws.send(message);
  }
}

export function broadcastAll(type: string, data: object) {
  const message = JSON.stringify({ type, data: JSON.stringify(data) });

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

  const message = JSON.stringify({
    type: 'rooms',
    data: JSON.stringify(roomsData),
  });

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

  const message = JSON.stringify({
    type: 'winners',
    data: JSON.stringify(winnersData),
  });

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

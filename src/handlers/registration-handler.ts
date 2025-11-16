import type { WebSocket } from 'ws';
import {
  dbPlayers,
  dbConnections,
  dbConnectionsToClient,
} from '../database/index.js';
import { randomUUID, createHash } from 'node:crypto';
import {
  sendResponse,
  broadcastWinners,
  broadcastRooms,
} from '../utils/send-messages.js';

interface RegistrationData {
  name: string;
  password: string;
}

export function handleRegistration(ws: WebSocket, data: RegistrationData) {
  const { name, password } = data;

  if (!name || !password) {
    sendResponse(ws, 'reg', {
      name,
      index: '',
      error: true,
      errorText: 'Name and password are required',
    });
    return;
  }

  let player = [...dbPlayers.values()].find((player) => player.name === name);

  if (player) {
    if (
      player.password !== createHash('sha256').update(password).digest('hex')
    ) {
      sendResponse(ws, 'reg', {
        name,
        index: player.id,
        error: true,
        errorText: 'Invalid password',
      });
      return;
    }

    console.log(`Player ${name} (ID: ${player.id}) logged in.`);
  } else {
    player = {
      id: randomUUID(),
      name,
      password: createHash('sha256').update(password).digest('hex'),
      wins: 0,
    };

    dbPlayers.set(player.id, player);
    console.log(`New player ${name} (ID: ${player.id}) registered.`);
  }

  dbConnections.set(player.id, ws);
  dbConnectionsToClient.set(ws, player.id);

  sendResponse(ws, 'reg', {
    name: player.name,
    index: player.id,
    error: false,
    errorText: '',
  });

  broadcastRooms(ws);
  broadcastWinners(ws);
  broadcastWinners();
}

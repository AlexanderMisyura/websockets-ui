import { WebSocket } from 'ws';
import { handleRegistration } from './registration-handler.js';

interface RequestMessage {
  type: string;
  data: string;
  id: number;
}

export function handleMessage(ws: WebSocket, message: string) {
  try {
    const req: RequestMessage = JSON.parse(message);
    const data = req.data ? JSON.parse(req.data) : {};

    switch (req.type) {
      case 'reg':
        handleRegistration(ws, data);
        break;

      case 'create_room':
        break;

      case 'add_user_to_room':
        break;

      case 'add_ships':
        break;

      case 'attack':
        break;

      case 'randomAttack':
        break;

      default:
        console.warn('Unknown message type:', req.type);
    }
  } catch (e) {
    console.error('Failed to handle message:', e);
  }
}

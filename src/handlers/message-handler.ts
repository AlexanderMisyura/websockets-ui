import { WebSocket } from 'ws';
import {
  handleRegistration,
  handleRoomCreate,
  handleRoomJoin,
  handleAddShips,
  handleAttack,
  handleRandomAttack,
  handleSinglePlay,
} from './index.js';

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
        handleRoomCreate(ws);
        break;

      case 'add_user_to_room':
        handleRoomJoin(ws, data.indexRoom);
        break;

      case 'add_ships':
        handleAddShips(ws, data);
        break;

      case 'attack':
        handleAttack(ws, data);
        break;

      case 'randomAttack':
        handleRandomAttack(ws, data);
        break;

      case 'single_play':
        handleSinglePlay(ws);
        break;

      default:
        console.warn('Unknown message type:', req.type);
    }
  } catch (error) {
    console.error('Failed to handle message:', error);
  }
}

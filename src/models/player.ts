import { WebSocket } from 'ws';
import { Board, Ship } from './index.js';

export interface Player {
  id: string;
  name: string;
  password: string;
  wins: number;
}

export interface PlayerConnected {
  playerId: string;
  name: string;
  ships: Ship[];
  board: Board;
  ws?: WebSocket;
  isBot?: boolean;
}

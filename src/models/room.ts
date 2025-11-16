import { PlayerConnected } from './player.js';

export interface Room {
  roomId: string;
  player: PlayerConnected;
}

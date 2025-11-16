import { PlayerConnected } from './player.js';

export interface Game {
  gameId: string;
  players: [PlayerConnected, PlayerConnected];
  currentPlayerId: string;
}

export interface Player {
  id: string;
  name: string;
  password: string;
  wins: number;
}

export interface PlayerConnected {
  playerId: string;
  name: string;
  ws: WebSocket;
}

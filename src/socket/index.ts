import { WebSocketServer } from 'ws';
import { handleMessage, handleDisconnect } from '../handlers/index.js';

export function createWebSocketServer(port: number) {
  const wss = new WebSocketServer({ port });

  console.log(`WebSocket server started on port ${port}`);

  wss.on('connection', (ws) => {
    console.log('Client connected');

    ws.on('message', (message) => {
      try {
        handleMessage(ws, message.toString());
      } catch (error) {
        console.error('Failed to parse message or handle request', error);
      }
    });

    ws.on('close', () => {
      console.log('Client disconnected');
      handleDisconnect(ws);
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
  });
}

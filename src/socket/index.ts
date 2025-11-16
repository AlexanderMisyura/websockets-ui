import { WebSocketServer } from 'ws';
import { handleMessage } from '../handlers/message.js';

export function createWebSocketServer(port: number) {
  const wss = new WebSocketServer({ port });

  console.log(`WebSocket server started on port ${port}`);

  wss.on('connection', (ws) => {
    console.log('Client connected');

    ws.on('message', (message) => {
      try {
        handleMessage(ws, message.toString());
      } catch (e) {
        console.error('Failed to parse message or handle request', e);
      }
    });

    ws.on('close', () => {
      console.log('Client disconnected');
    });

    ws.on('error', (e) => {
      console.error('WebSocket error:', e);
    });
  });
}

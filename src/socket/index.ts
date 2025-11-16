import { WebSocketServer } from 'ws';

export function createWebSocketServer(port: number) {
  const wss = new WebSocketServer({ port });

  console.log(`WebSocket server started on port ${port}`);

  wss.on('connection', (ws) => {
    console.log('Client connected');

    ws.on('message', (message) => {
      try {
        const dataString = message.toString();

        console.log('Received:', dataString);

        ws.send(
          JSON.stringify({
            type: 'echo',
            data: dataString,
            id: 0,
          })
        );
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

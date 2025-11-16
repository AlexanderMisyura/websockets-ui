import { httpServer } from './http_server/index.js';
import { createWebSocketServer } from './socket/index.js';

const HTTP_PORT = 8181;
const WS_PORT = 3000;

console.log(`Static http server started on port ${HTTP_PORT}`);

httpServer.listen(HTTP_PORT);

createWebSocketServer(WS_PORT);

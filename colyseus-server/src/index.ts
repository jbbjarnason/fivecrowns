import { Server } from 'colyseus';
import { createServer } from 'http';
import { FiveCrownsRoom } from './rooms/FiveCrownsRoom';

const port = Number(process.env.PORT) || 2567;
const gameServer = new Server({
    server: createServer(),
});

gameServer.define('five_crowns', FiveCrownsRoom);

gameServer.listen(port);
console.log(`Colyseus server listening on ws://0.0.0.0:${port}`);
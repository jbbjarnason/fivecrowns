import express from 'express';
import http from 'http';
import { Server as IOServer } from 'socket.io';
import mediasoup from 'mediasoup';

const app = express();
const server = http.createServer(app);
const io = new IOServer(server, { path: '/mediasoup' });

let worker: mediasoup.types.Worker;
let router: mediasoup.types.Router;

const mediaCodecs: mediasoup.types.RtpCodecCapability[] = [
    { kind: 'audio', mimeType: 'audio/opus', clockRate: 48000, channels: 2 },
    { kind: 'video', mimeType: 'video/VP8', clockRate: 90000, parameters: {} }
];

(async () => {
    worker = await mediasoup.createWorker({
        rtcMinPort: 10000,
        rtcMaxPort: 10100,
    });
    router = await worker.createRouter({ mediaCodecs });

    io.on('connection', socket => {
        let transport: mediasoup.types.WebRtcTransport;

        socket.on('create-transport', async (_, callback) => {
            transport = await router.createWebRtcTransport({
                listenIps: [{ ip: '0.0.0.0', announcedIp: process.env.HOST_IP }],
                enableUdp: true,
                enableTcp: true,
                preferUdp: true,
            });
            callback({
                id: transport.id,
                iceParameters: transport.iceParameters,
                iceCandidates: transport.iceCandidates,
                dtlsParameters: transport.dtlsParameters,
            });
        });

        socket.on('connect-transport', async (dtlsParameters, callback) => {
            await transport.connect({ dtlsParameters });
            callback();
        });

        socket.on('produce', async ({ kind, rtpParameters }, callback) => {
            const producer = await transport.produce({ kind, rtpParameters });
            callback({ id: producer.id });
        });

        socket.on('consume', async ({ producerId, rtpCapabilities }, callback) => {
            if (!router.canConsume({ producerId, rtpCapabilities })) {
                callback({ error: 'Cannot consume' });
                return;
            }
            const consumer = await transport.consume({ producerId, rtpCapabilities, paused: false });
            callback({ id: consumer.id, producerId, kind: consumer.kind, rtpParameters: consumer.rtpParameters });
        });

        // TODO: handle ICE candidates, resume, pause, close
    });

    server.listen(4443, () => console.log('Mediasoup server listening on port 4443'));
})();
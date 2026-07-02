import { WebSocketServer } from 'ws';
import WebSocket from 'ws';
import { Server as HTTPServer } from 'http';
import { MessageType, SocketType } from './socket.types';
import { subscriber } from '../redis/redisClient';

class ForgeWebSocket {
    private wss: WebSocketServer;
    private wsConnection: Map<string, Set<WebSocket>>;

    constructor(server: HTTPServer) {
        this.wss = new WebSocketServer({
            server
        });
        this.wsConnection = new Map();
        this.init();
        this.initRedis();
    }

    public init() {
        this.wss.on('connection', (socket) => {
            socket.on('message', (message) => {
                this.handleMessage(message.toString(), socket);
            });
            socket.on('close', () => {
                this.cleanupSocket(socket);
            });
        });
    }

    private initRedis() {
        subscriber.on('message', (channel, message) => {
            const executionId = channel.split(':')[1];
            if (!executionId) return;
            
            const connections = this.wsConnection.get(executionId);
            if (!connections) return;

            connections.forEach((ws) => {
                if (ws.readyState === WebSocket.OPEN) {
                    ws.send(message);
                }
            });
        });
    }

    private handleMessage(message: string, socket: WebSocket) {
        try {
            const socketMessage: SocketType = JSON.parse(message);

            switch (socketMessage.type) {
                case MessageType.SUBSCRIBE:
                    return this.handleSubscribe(socketMessage, socket);
                
                case MessageType.UNSUBSCRIBE:
                    return this.handleUnsubscribe(socketMessage, socket);
            }
        } catch (err) {
            console.log('Failed to parse message:', err);
        }
    }

    private handleSubscribe(
        subscribe: Extract<SocketType, { type: MessageType.SUBSCRIBE }>,
        socket: WebSocket
    ) {
        try {
            const { executionId } = subscribe.payload;
            if (!executionId) {
                console.log('execution-id not found');
                return;
            }

            if (!this.wsConnection.has(executionId)) {
                this.wsConnection.set(executionId, new Set<WebSocket>());
            }
            this.wsConnection.get(executionId)?.add(socket);

            subscriber.subscribe(`result:${executionId}`, (err) => {
                if (err) {
                    console.log('Redis subscribe error: ', err);
                }
            });

            socket.send(JSON.stringify({
                type: MessageType.SUBSCRIBE,
                executionId,
                success: true
            }));
        } catch (err) {
            console.log('handleSubscribe error: ', err);
        }
    }

    private handleUnsubscribe(
        unsubscribe: Extract<SocketType, { type: MessageType.UNSUBSCRIBE }>,
        socket: WebSocket
    ) {
        try {
            const { executionId } = unsubscribe;
            if (!executionId) {
                console.log('execution-id not found');
                return;
            }

            const connection = this.wsConnection.get(executionId);
            if (!connection || !connection.has(socket)) {
                console.log('connection not found for executionId: ', executionId);
                return;
            }

            connection.delete(socket);
            if (connection.size == 0) {
                this.wsConnection.delete(executionId);
                subscriber.unsubscribe(`result:${executionId}`);
            }

            console.log(`User disconnected from the room ${executionId}`);

            socket.send(JSON.stringify({
                type: 'UNSUBSCRIBE',
                executionId,
                success: true
            }));
        } catch (err) {
            console.log('handleUnsubscribe error:', err);
        }
    }

    private cleanupSocket(socket: WebSocket) {
        this.wsConnection.forEach((connections, executionId) => {
            if (connections.has(socket)) {
                connections.delete(socket);
                if (connections.size === 0) {
                    this.wsConnection.delete(executionId);
                }
            }
        });
    }
}

export default ForgeWebSocket;
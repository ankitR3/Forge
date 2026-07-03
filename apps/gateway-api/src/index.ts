import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import authRouter from './routes/auth.route'
import executionRouter from './routes/execution.route';
import ForgeWebSocket from './socket/socket';
import http from 'http';

dotenv.config();

const app = express();
const PORT = process.env.PORT;
app.use(express.json());

if(!PORT) {
    console.error('PORT not found');
    process.exit(1);
}

app.use(cors({
    origin: [
        'http://localhost:3000'
    ]
}));

app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'ok'
    });
})

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/execute', executionRouter);

const server = http.createServer(app);
new ForgeWebSocket(server);

server.listen(PORT, () => {
    console.log(`Server running on PORT ${PORT}`);
});
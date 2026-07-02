import { Request, Response } from 'express';
import prisma from '@forge/db';
import { pushToQueue } from '../../redis/redisQueue';

export async function submitJobController(req: Request, res: Response) {
    try {
        // 1. get code and language from req.body
        const { code, language } = req.body;

        if (!code || !language) {
            return res.status(400).json({
                message: 'code and language both required'
            });
        }

        // 2. get userId from req.user (auth middleware put it there)
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({
                message: 'unauthorized'
            });
        }

        // 3. create execution record in Postgres using prisma
        const execution = await prisma.executionJob.create({
            data: {
                userId,
                code,
                language
            }
        });

        // 4. push execution id to Redis queue
        await pushToQueue(execution.id);

        // 5. send back the execution id
        return res.status(201).json({
            executionId: execution.id
        });
    } catch (err) {
        console.log('submit-job error: ', err);
        return res.status(500).json({
            message: 'internal server error'
        });
    }
}
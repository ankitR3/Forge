import { Request, Response } from 'express';
import prisma from '@forge/db';

export async function getJobController(req: Request, res: Response) {
    try {
        // 1. get executionId from req.params.id
        const executionId = req.params.id as string;

        if (!executionId) {
            return res.status(400).json({
                message: 'execution id is required'
            });
        }

        // 2. find execution in Postgres using prisma
        const execution = await prisma.executionJob.findUnique({
            where: {
                id: executionId
            }
        });

        // 3. if not found → return 404
        if (!execution) {
            return res.status(404).json({
                message: 'execution not found'
            });
        }

        // 4. return the execution record
        return res.status(200).json({
            execution
        })
    } catch (err) {
        console.log('get job error: ', err);
        return res.status(500).json({
            message: 'internal server error'
        });
    }
}
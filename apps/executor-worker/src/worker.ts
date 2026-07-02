import { popFromQueue } from './redis/redisQueue';
import prisma, { Status } from '@forge/db';
import { runCode } from './docker/runner';
import { publisher } from './redis/redisClient';

export async function startWorker() {
    console.log('Worker started, waiting for jobs');
    while (true) {
        try {
            const executionId = await popFromQueue();
            if (!executionId) continue;

            const execution = await prisma.executionJob.findUnique({
                where: {
                    id: executionId
                }
            });

            if (!execution) {
                console.log(`Execution ${executionId} not found in database`);
                continue;
            }

            await prisma.executionJob.update({
                where: {
                    id: executionId
                },
                data: {
                    status: Status.RUNNING
                }
            });

            const result = await runCode(executionId, execution.code, execution.language);

            await prisma.executionJob.update({
                where: {
                    id: executionId
                },
                data: {
                    status: result.error ? Status.FAILED : Status.SUCCESS,
                    output: result.output,
                    error: result.error,
                }
            });

            await publisher.publish(`result:${executionId}`, JSON.stringify({
                executionId,
                status: result.error ? Status.FAILED : Status.SUCCESS,
                output: result.output,
                error: result.error,
            }));

            console.log(`Execution ${executionId} completed`);
        } catch (err) {
            console.log('Worker error processing job:', err);
        }
    }
}
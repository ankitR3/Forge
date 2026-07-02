import { publisher } from './redisClient';

const QUEUE_NAME = "execution_queue";

export async function pushToQueue(executionId: string) {
    await publisher.lpush(QUEUE_NAME, executionId);
}

export async function popFromQueue() {
    const result = await publisher.brpop(QUEUE_NAME, 0);
    if (!result) return null;
    return result[1];
}
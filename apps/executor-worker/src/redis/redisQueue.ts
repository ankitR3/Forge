import { publisher } from './redisClient';

const QUEUE_NAME = "execution_queue"

export async function popFromQueue(): Promise<string | null> {
    const result = await publisher.brpop(QUEUE_NAME, 0);
    if (!result) return null;
    return result[1];
}
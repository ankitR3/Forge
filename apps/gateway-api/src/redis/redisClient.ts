import Redis from 'ioredis';

export const publisher = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

export const subscriber = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

publisher.on('error', (err) =>
    console.error('Publisher Redis error:', err)
);

subscriber.on('error', (err) =>
    console.error('Subscriber Redis error:', err)
);
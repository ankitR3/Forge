import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { publisher } from '../redis/redisClient';

export default async function authMiddleware(req: Request, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            message: 'unauthorized'
        });
    }

    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET;

    if (!token) {
        return res.status(500).json({
            message: 'token not found'
        });
    }

    if (!secret) {
        return res.status(401).json({
            message: 'jwt_secret not configured'
        });
    }

    try {
        const decoded = jwt.verify(token, secret) as AuthUser;
        const isBlacklisted = await publisher.get(`blacklist:${token}`);
        
        if (isBlacklisted) {
            return res.status(401).json({
                message: 'token invalidated'
            });
        }

        req.user = decoded;
        next();
    } catch (err) {
        console.log('auth error: ', err);
        return res.status(401).json({
            message: 'unauthorized'
        });
    }
}
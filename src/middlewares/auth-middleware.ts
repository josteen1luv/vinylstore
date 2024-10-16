import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { RESPONSE_STATUS } from '../constants';

const authMiddleware = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        res.status(RESPONSE_STATUS.UNAUTHORIZED).json({
            message: 'Not authorized (no token provided)',
        });
        return;
    }

    const token = authHeader.split(' ')[1];

    jwt.verify(
        token,
        process.env.JWT_SECRET_KEY as string,
        /* eslint-disable @typescript-eslint/no-explicit-any */
        (err: Error | null, decoded: any) => {
            if (err) {
                res.status(RESPONSE_STATUS.UNAUTHORIZED).json({
                    message: 'Invalid token',
                });
                return;
            }

            req.user = decoded;
            next();
        }
    );
};

export default authMiddleware;

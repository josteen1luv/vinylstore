import { Request, Response, NextFunction } from 'express';
import logger from '../logger';

const logRequest = (req: Request, res: Response, next: NextFunction): void => {
    logger.info(`Incoming request: ${req.method} ${req.url}`);
    next();
};

export default logRequest;

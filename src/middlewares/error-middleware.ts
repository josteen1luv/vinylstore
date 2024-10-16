import { Request, Response } from 'express';
import logger from '../logger';
import { RESPONSE_STATUS } from '../constants';

const errorMiddleware = (err: Error, req: Request, res: Response): void => {
    logger.error(err.message);
    res.status(RESPONSE_STATUS.INTERNAL_SERVER_ERROR).json({
        message: 'Internal Server Error',
    });
};

export default errorMiddleware;

import { Request, Response, NextFunction } from 'express';
import { version } from '../../package.json';
import { RESPONSE_STATUS } from '../constants';

const HealthController = {
    health: async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            const headers: { [key: string]: string } = {
                'Content-Type': 'application/json',
                'X-Powered-By': 'Node.js',
                'Cache-Control': 'no-cache, no-store, must-revalidate',
                Connection: 'keep-alive',
                Date: new Date().toUTCString(),
            };

            res.writeHead(RESPONSE_STATUS.OK, headers);
            res.end(JSON.stringify({ version }));
        } catch (e) {
            next(e);
        }
    },
};

export default HealthController;

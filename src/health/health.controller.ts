import { Controller, Get, HttpStatus, Res } from '@nestjs/common';
import { Response } from 'express';

// because of importing outside of src directory nest compiles to dist incorrectly
// import { version } from '../../package.json';

@Controller('health')
export class HealthController {
    @Get()
    async health(@Res() res: Response): Promise<void> {
        try {
            const headers: { [key: string]: string } = {
                'Content-Type': 'application/json',
                'X-Powered-By': 'Node.js',
                'Cache-Control': 'no-cache, no-store, must-revalidate',
                Connection: 'keep-alive',
                Date: new Date().toUTCString(),
            };

            res.set(headers);
            res.status(HttpStatus.OK).json({ version: '1.0.0' });
        } catch (error) {
            res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
                message: 'Internal Server Error',
            });
        }
    }
}

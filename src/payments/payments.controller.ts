import { Controller, Get, HttpStatus, Res } from '@nestjs/common';
import { Response } from 'express';

@Controller('payments')
export class PaymentsController {
    @Get('/success')
    async success(@Res() res: Response): Promise<void> {
        res.status(HttpStatus.OK).json({ message: 'success' });
    }

    @Get('/cancel')
    async cancel(@Res() res: Response): Promise<void> {
        res.status(HttpStatus.OK).json({ message: 'canceled' });
    }
}

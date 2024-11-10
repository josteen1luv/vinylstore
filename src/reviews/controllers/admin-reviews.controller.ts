import {
    Controller,
    Delete,
    HttpStatus,
    Inject,
    Param,
    Req,
    Res,
    UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../../auth/auth.guard';
import { RolesGuard } from '../../roles/roles.guard';
import { Roles } from '../../roles/roles.decorator';
import { Request, Response } from 'express';
import { ReviewsService } from '../reviews.service';

@ApiTags('admin panel')
@ApiBearerAuth('access-token')
@Roles('admin')
@UseGuards(AuthGuard, RolesGuard)
@Controller('admin/reviews')
export class AdminReviewsController {
    constructor(
        @Inject('REVIEWS_SERVICE')
        private readonly reviewsService: ReviewsService
    ) {}

    @Delete(':vinylId/:userId')
    async deleteReviewFromChosenUser(
        @Param('vinylId') vinylId: string,
        @Param('userId') userId: string,
        @Res() res: Response,
        @Req() req: Request
    ): Promise<void> {
        const adminId = req.user.id;
        const message = await this.reviewsService.deleteReview(
            vinylId,
            userId,
            adminId
        );

        res.status(HttpStatus.OK).json({
            message,
        });
    }
}

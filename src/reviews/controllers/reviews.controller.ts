import {
    Body,
    Controller,
    Delete,
    Get,
    HttpStatus,
    Inject,
    Param,
    Post,
    Put,
    Req,
    Res,
    UseGuards,
} from '@nestjs/common';
import { AddReviewDto } from '../dtos/add-review.dto';
import { ReviewDto } from '../dtos/review.dto';
import { ReviewsService } from '../reviews.service';
import { Request, Response } from 'express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PaginationResponseDto } from '../../shared/dtos/pagination.dto';
import { PaginationQuery } from '../../shared/decorators/pagination.decorator';
import { Pagination } from '../../shared/types/pagination';
import { AuthGuard } from '../../auth/auth.guard';

@ApiTags('reviews')
@ApiBearerAuth('access-token')
@UseGuards(AuthGuard)
@Controller('reviews')
export class ReviewsController {
    constructor(
        @Inject('REVIEWS_SERVICE')
        private readonly reviewsService: ReviewsService
    ) {}

    @Get(':vinylId')
    async getAllReviewsForVinyl(
        @PaginationQuery() pagination: Pagination,
        @Param('vinylId') vinylId: string
    ): Promise<PaginationResponseDto<ReviewDto>> {
        return this.reviewsService.getAllReviewsForVinyl(pagination, vinylId);
    }

    @Put(':vinylId')
    async reviewVinyl(
        @Body() addReviewDto: AddReviewDto,
        @Param('vinylId') vinylId: string,
        @Req() req: Request
    ): Promise<ReviewDto> {
        const userId: string = req.user.id;
        return this.reviewsService.reviewVinyl(addReviewDto, vinylId, userId);
    }

    @Delete(':vinylId')
    async deleteReview(
        @Param('vinylId') vinylId: string,
        @Req() req: Request,
        @Res() res: Response
    ): Promise<void> {
        const userId: string = req.user.id;
        const message = await this.reviewsService.deleteReview(
            vinylId,
            userId,
            null
        );

        res.status(HttpStatus.OK).json({
            message,
        });
    }
}

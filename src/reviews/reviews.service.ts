import {
    HttpException,
    HttpStatus,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { AddReviewDto } from './dtos/add-review.dto';
import { ReviewDto } from './dtos/review.dto';
import { Review } from './review.entity';
import { InjectModel } from '@nestjs/sequelize';
import { PaginationResponseDto } from '../shared/dtos/pagination.dto';
import { Pagination } from '../shared/types/pagination';
import { SystemLog } from '../logs/log.entity';

@Injectable()
export class ReviewsService {
    constructor(
        @InjectModel(Review)
        private readonly reviewModel: typeof Review,
        @InjectModel(SystemLog)
        private readonly logModel: typeof SystemLog
    ) {}

    public async reviewVinyl(
        addReviewDto: AddReviewDto,
        vinylId: string,
        userId: string
    ): Promise<ReviewDto> {
        const review = await this.reviewModel.findOne({
            where: { userId, vinylId },
        });
        if (!review) {
            const review = await this.reviewModel.create({
                ...addReviewDto,
                vinylId,
                userId,
            });

            await this.logModel.create({
                userId,
                entity: 'Review',
                action: 'create',
                data: review,
                timestamp: new Date(),
            });

            return new ReviewDto(review);
        }
        await review.update(addReviewDto);

        await this.logModel.create({
            userId,
            entity: 'Review',
            action: 'update',
            data: review,
            timestamp: new Date(),
        });

        return new ReviewDto(review);
    }

    public async deleteReview(
        vinylId: string,
        userId: string,
        adminId: string | null
    ): Promise<string> {
        console.log(vinylId, userId, adminId);
        const review = await this.reviewModel.findOne({
            where: { userId, vinylId },
        });
        if (!review) {
            throw new HttpException(
                'This user did not review this vinyl yet',
                HttpStatus.NOT_FOUND
            );
        }
        await review.destroy();

        await this.logModel.create({
            userId: adminId || userId,
            entity: 'Review',
            action: 'delete',
            data: review,
            timestamp: new Date(),
        });
        return `You successfully removed review on this vinyl (vinylId: ${vinylId}).`;
    }

    public async getAllReviewsForVinyl(
        {
            page = 1,
            limit = 5,
            sortBy = 'createdAt',
            order = 'DESC',
        }: Pagination,
        vinylId: string
    ): Promise<PaginationResponseDto<ReviewDto>> {
        const { count, rows } = await this.reviewModel.findAndCountAll({
            order: [[sortBy, order]],
            limit,
            offset: (page - 1) * limit,
            where: { vinylId },
        });

        const reviews = rows.map((review) => new ReviewDto(review));
        return new PaginationResponseDto(reviews, count, page, limit);
    }
}

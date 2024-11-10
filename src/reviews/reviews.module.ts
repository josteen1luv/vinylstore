import { Module } from '@nestjs/common';
import { ReviewsController } from './controllers/reviews.controller';
import { ReviewsService } from './reviews.service';
import { SequelizeModule } from '@nestjs/sequelize';
import { Review } from './review.entity';
import { AuthModule } from '../auth/auth.module';
import { AdminReviewsController } from './controllers/admin-reviews.controller';
import { SystemLog } from '../logs/log.entity';

@Module({
    imports: [AuthModule, SequelizeModule.forFeature([Review, SystemLog])],
    controllers: [ReviewsController, AdminReviewsController],
    providers: [{ provide: 'REVIEWS_SERVICE', useClass: ReviewsService }],
})
export class ReviewsModule {}

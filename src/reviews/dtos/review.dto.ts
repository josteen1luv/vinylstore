import { ApiProperty } from '@nestjs/swagger';

import { Review } from '../review.entity';

export class ReviewDto {
    constructor(review: Review) {
        this.userId = review.userId;
        this.content = review.content;
        this.rating = review.rating;
    }

    @ApiProperty()
    readonly userId: string;

    @ApiProperty()
    readonly content: string;

    @ApiProperty()
    readonly rating: number;
}

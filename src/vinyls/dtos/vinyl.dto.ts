import { ApiProperty } from '@nestjs/swagger';

import { Vinyl } from '../vinyl.entity';
import { ReviewDto } from '../../reviews/dtos/review.dto';
import { Review } from '../../reviews/review.entity';

export class VinylDto {
    constructor(
        vinyl: Vinyl,
        firstReview?: Review | undefined,
        avgRating?: number
    ) {
        this.id = vinyl.id;
        this.name = vinyl.name;
        this.description = vinyl.description;
        this.authorName = vinyl.authorName;
        this.price = vinyl.price;
        this.createdAt = vinyl.createdAt.toISOString();
        this.firstReview = firstReview
            ? new ReviewDto(firstReview as Review)
            : null;
        this.avgRating = avgRating;
    }

    @ApiProperty()
    readonly id: string;

    @ApiProperty()
    readonly authorName: string;

    @ApiProperty()
    readonly name: string;

    @ApiProperty()
    readonly description: string;

    @ApiProperty()
    readonly price: number;

    @ApiProperty()
    readonly createdAt: string;

    @ApiProperty()
    readonly firstReview?: ReviewDto;

    @ApiProperty()
    readonly avgRating?: number;
}

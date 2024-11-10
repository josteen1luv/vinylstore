import { User } from '../user.entity';
import { ApiProperty } from '@nestjs/swagger';
import { Review } from '../../reviews/review.entity';
import { ReviewDto } from '../../reviews/dtos/review.dto';

export class UserDto {
    constructor(user: User, reviews?: ReviewDto[]) {
        this.id = user.id;
        this.email = user.email;
        this.firstName = user.firstName;
        this.lastName = user.lastName;
        this.birthdate = user.birthdate;
        this.avatarUrl = user.avatarUrl;
        this.reviews = reviews;
    }

    @ApiProperty()
    readonly id: string;

    @ApiProperty()
    readonly email: string;

    @ApiProperty()
    readonly firstName: string;

    @ApiProperty()
    readonly lastName: string;

    @ApiProperty({ example: '31/01/2000', description: 'Format: DD/MM/YYYY' })
    readonly birthdate: string;

    @ApiProperty()
    readonly avatarUrl: string;

    @ApiProperty()
    readonly reviews: ReviewDto[];
}

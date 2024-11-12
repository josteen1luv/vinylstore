import { User } from '../user.entity';
import { ApiProperty } from '@nestjs/swagger';
import { ReviewDto } from '../../reviews/dtos/review.dto';
import { PurchasedVinylDto } from '../../vinyls/dtos/purchased-vinyl.dto';
import { EMAIL } from '../../constants';

export class UserDto {
    constructor(
        user: User,
        reviews?: ReviewDto[],
        purchasedVinyls?: PurchasedVinylDto[]
    ) {
        this.id = user.id;
        this.email = user.email;
        this.firstName = user.firstName;
        this.lastName = user.lastName;
        this.birthdate = user.birthdate;
        this.avatarUrl = user.avatarUrl;
        this.reviews = reviews;
        this.purchasedVinyls = purchasedVinyls;
    }

    @ApiProperty()
    readonly id: string;

    @ApiProperty({ example: EMAIL })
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

    @ApiProperty()
    readonly purchasedVinyls: PurchasedVinylDto[];
}

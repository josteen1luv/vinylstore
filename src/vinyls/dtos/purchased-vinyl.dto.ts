import { ApiProperty } from '@nestjs/swagger';

import { PurchasedVinyl } from '../purchased-vinyl.entity';

export class PurchasedVinylDto {
    constructor(purchasedVinyl: PurchasedVinyl) {
        this.name = purchasedVinyl.name;
        this.description = purchasedVinyl.description;
        this.authorName = purchasedVinyl.authorName;
        this.price = purchasedVinyl.price;
        this.vinylId = purchasedVinyl.vinylId;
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
    readonly vinylId: string;
}

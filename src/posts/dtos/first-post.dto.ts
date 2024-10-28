import { ApiProperty } from '@nestjs/swagger';

import { UserWithFirstPostRow } from '../../shared/types/user-with-first-post';

export class FirstPostDto {
    constructor(userWithFirstPostRow: UserWithFirstPostRow) {
        this.id = userWithFirstPostRow.postId;
        this.title = userWithFirstPostRow.title;
        this.description = userWithFirstPostRow.description;
        this.createdAt = userWithFirstPostRow.createdAt.toISOString();
    }

    @ApiProperty()
    readonly id: string;

    @ApiProperty()
    readonly title: string;

    @ApiProperty()
    readonly description: string;

    @ApiProperty()
    readonly createdAt: string;
}

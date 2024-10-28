import { ApiProperty } from '@nestjs/swagger';

import { Post } from '../post.entity';

export class PostDto {
    constructor(post: Post) {
        this.id = post.id;
        this.title = post.title;
        this.description = post.description;
        this.authorId = post.authorId;
        this.createdAt = post.createdAt.toISOString();
    }

    @ApiProperty()
    readonly id: string;

    @ApiProperty()
    readonly title: string;

    @ApiProperty()
    readonly description: string;

    @ApiProperty()
    readonly authorId: string;

    @ApiProperty()
    readonly createdAt: string;
}

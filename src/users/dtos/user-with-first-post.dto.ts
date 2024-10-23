import { ApiProperty } from '@nestjs/swagger';
import { FirstPostDto } from '../../posts/dtos/first-post.dto';

export class UserWithFirstPostDto {
    constructor(userId: string, firstPost: FirstPostDto, likeCount: number) {
        this.userId = userId;
        this.firstPost = firstPost;
        this.likeCount = likeCount;
    }

    @ApiProperty()
    readonly userId: string;

    @ApiProperty()
    readonly firstPost: FirstPostDto;

    @ApiProperty()
    readonly likeCount: number;
}

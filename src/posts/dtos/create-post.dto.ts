import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePostDto {
    @ApiProperty()
    @IsString()
    @MinLength(3)
    readonly title: string;

    @ApiProperty()
    @IsString()
    @MinLength(10)
    readonly description: string;
}

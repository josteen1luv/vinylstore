import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { DESCRIPTION_MIN_LENGTH, TITLE_MIN_LENGTH } from '../../constants';

export class CreatePostDto {
    @ApiProperty()
    @IsString()
    @MinLength(TITLE_MIN_LENGTH)
    readonly title: string;

    @ApiProperty()
    @IsString()
    @MinLength(DESCRIPTION_MIN_LENGTH)
    readonly description: string;
}

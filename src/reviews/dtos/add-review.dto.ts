import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, Max, Min, MinLength } from 'class-validator';
import { DESCRIPTION_MIN_LENGTH } from '../../constants';

export class AddReviewDto {
    // TODO add constant for content min length
    @ApiProperty()
    @IsString()
    @MinLength(DESCRIPTION_MIN_LENGTH)
    readonly content: string;

    // TODO make constants for min max rating
    @ApiProperty()
    @IsInt()
    @Min(1)
    @Max(5)
    readonly rating: number;
}

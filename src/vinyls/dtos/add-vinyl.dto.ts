import { IsNumber, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { DESCRIPTION_MIN_LENGTH, TITLE_MIN_LENGTH } from '../../constants';

export class AddVinylDto {
    @ApiProperty()
    @IsString()
    readonly authorName: string;

    // TODO rename constant for min name length
    @ApiProperty()
    @IsString()
    @MinLength(TITLE_MIN_LENGTH)
    readonly name: string;

    @ApiProperty()
    @IsString()
    @MinLength(DESCRIPTION_MIN_LENGTH)
    readonly description: string;

    @ApiProperty()
    @IsNumber()
    readonly price: number;
}

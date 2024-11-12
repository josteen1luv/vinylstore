import { IsNumber, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { DESCRIPTION_MIN_LENGTH, VINYL_NAME_MIN_LENGTH } from '../../constants';

export class AddVinylDto {
    @ApiProperty()
    @IsString()
    readonly authorName: string;

    @ApiProperty()
    @IsString()
    @MinLength(VINYL_NAME_MIN_LENGTH)
    readonly name: string;

    @ApiProperty()
    @IsString()
    @MinLength(DESCRIPTION_MIN_LENGTH)
    readonly description: string;

    @ApiProperty()
    @IsNumber()
    readonly price: number;
}

import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateUserDto {
    @ApiProperty()
    @IsString()
    @MinLength(2)
    readonly firstName: string;

    @ApiProperty()
    @IsString()
    @MinLength(2)
    readonly lastName: string;
}

import { IsString, IsEmail, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import {
    FIRSTNAME_MIN_LENGTH,
    LASTNAME_MIN_LENGTH,
    PASSWORD_MIN_LENGTH,
} from '../../constants';

export class RegisterUserDto {
    @ApiProperty()
    @IsEmail()
    readonly email: string;

    @ApiProperty()
    @IsString()
    @MinLength(PASSWORD_MIN_LENGTH)
    readonly password: string;

    @ApiProperty()
    @IsString()
    @MinLength(FIRSTNAME_MIN_LENGTH)
    readonly firstName: string;

    @ApiProperty()
    @IsString()
    @MinLength(LASTNAME_MIN_LENGTH)
    readonly lastName: string;
}

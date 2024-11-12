import { IsString, IsEmail, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { EMAIL } from '../../constants';

export class LoginUserDto {
    @ApiProperty({ example: EMAIL })
    @IsEmail()
    readonly email: string;

    @ApiProperty()
    @IsString()
    @MinLength(6)
    readonly password: string;
}

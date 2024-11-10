import {
    IsString,
    IsEmail,
    MinLength,
    Matches,
    Validate,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import {
    FIRSTNAME_MIN_LENGTH,
    LASTNAME_MIN_LENGTH,
    PASSWORD_MIN_LENGTH,
} from '../../constants';
import { IsValidDateConstraint } from '../../shared/validators/date.validator';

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

    @ApiProperty({ example: '31/01/2000', description: 'Format: DD/MM/YYYY' })
    @Matches(/^\d{2}\/\d{2}\/\d{4}$/, {
        message: 'Invalid date format. Use DD/MM/YYYY',
    })
    @Validate(IsValidDateConstraint, {
        message:
            'Invalid date. Please provide a valid day/month/year combination.',
    })
    readonly birthdate: string;

    @ApiProperty()
    @IsString()
    readonly avatarUrl?: string;
}

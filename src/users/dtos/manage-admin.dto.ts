import { ApiProperty } from '@nestjs/swagger';
import { EMAIL } from '../../constants';
import { IsEmail } from 'class-validator';

export class ManageAdminDto {
    @ApiProperty({
        description:
            'User with that email will be granted with or lose admin rights ',
        example: EMAIL,
    })
    @IsEmail()
    email: string;
}

import { PassportStrategy } from '@nestjs/passport';
import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { Strategy, VerifyCallback } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';
import { RegisterUserDto } from '../users/dtos/register-user.dto';
import { AuthService } from './auth.service';
import { LoginUserResponseDto } from '../users/dtos/login-user-response.dto';
import bcrypt from 'bcrypt';
import { BCRYPT_SALT } from '../constants';
import crypto from 'crypto';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
    constructor(
        private configService: ConfigService,
        @Inject('AUTH_SERVICE') private authService: AuthService
    ) {
        super({
            clientID: configService.get<string>('google.clientId'),
            clientSecret: configService.get<string>('google.clientSecret'),
            callbackURL: configService.get<string>('google.redirectUrl'),
            scope: ['email', 'profile'],
        });
    }

    async validate(
        accessToken: string,
        refreshToken: string,
        profile: any,
        done: VerifyCallback
    ): Promise<any> {
        const { name, emails, photos } = profile;

        const dto = new RegisterUserDto();
        dto.email = emails[0].value;
        dto.firstName = name.givenName;
        dto.lastName = name?.familyName || 'N/A';
        dto.avatarUrl = photos[0].value || null;
        dto.birthdate = 'N/A';

        const randomPassword = crypto.randomBytes(16).toString('hex');

        dto.password = await bcrypt.hash(randomPassword, BCRYPT_SALT);

        const { user } = await this.authService.findOrCreateUser(dto);

        if (!user) {
            throw new UnauthorizedException();
        }

        const token = await this.authService.signToken(user);

        const loginUserResponseDto: LoginUserResponseDto =
            new LoginUserResponseDto(user, token);
        done(null, loginUserResponseDto);
    }
}

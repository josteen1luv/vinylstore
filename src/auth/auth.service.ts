import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
    constructor(
        private readonly jwtService: JwtService,
        private configService: ConfigService
    ) {}

    validateToken(token: string) {
        return this.jwtService.verify(token, {
            secret: this.configService.get<string>('jwt.secret'),
        });
    }
}

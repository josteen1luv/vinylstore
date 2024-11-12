import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
    ForbiddenException,
    HttpException,
    Inject,
} from '@nestjs/common';

import { AuthService } from './auth.service';

@Injectable()
export class AuthGuard implements CanActivate {
    constructor(
        @Inject('AUTH_SERVICE') private readonly authService: AuthService
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        try {
            const request = context.switchToHttp().getRequest();
            const { authorization }: any = request.headers;
            const token = authorization?.split(' ')[1];
            if (!authorization || authorization.trim() === '') {
                throw new UnauthorizedException('Please provide token');
            }
            if (token && (await this.authService.isTokenBlacklisted(token))) {
                throw new UnauthorizedException('Token is blacklisted');
            }
            const authToken = authorization.replace(/bearer/gim, '').trim();
            request.user = await this.authService.validateToken(authToken);
            return true;
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            throw new ForbiddenException('Invalid token');
        }
    }
}

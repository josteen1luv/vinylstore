import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { AuthGuard } from './auth.guard';
import { AuthService } from './auth.service';

@Module({
    imports: [
        JwtModule.register({
            secret: process.env.JWT_SECRET_KEY,
            signOptions: { expiresIn: '1h' },
        }),
    ],
    providers: [
        { provide: 'AUTH_SERVICE', useClass: AuthService },
        { provide: 'AUTH_GUARD', useClass: AuthGuard },
    ],
    exports: ['AUTH_SERVICE', 'AUTH_GUARD'],
})
export class AuthModule {}

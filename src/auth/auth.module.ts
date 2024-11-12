import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { AuthGuard } from './auth.guard';
import { AuthService } from './auth.service';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule } from '@nestjs/config';
import { GoogleStrategy } from './auth-google.strategy';
import { SequelizeModule } from '@nestjs/sequelize';
import { User } from '../users/user.entity';
import { SystemLog } from '../logs/log.entity';
import { AuthController } from './auth.controller';
import { TokenBlacklist } from './token-blacklist.entity';

@Module({
    imports: [
        PassportModule,
        JwtModule.register({
            secret: process.env.JWT_SECRET_KEY,
            signOptions: { expiresIn: '1h' },
        }),
        ConfigModule,
        SequelizeModule.forFeature([User, SystemLog, TokenBlacklist]),
    ],
    controllers: [AuthController],
    providers: [
        { provide: 'AUTH_SERVICE', useClass: AuthService },
        { provide: 'AUTH_GUARD', useClass: AuthGuard },
        { provide: 'GOOGLE_STRATEGY', useClass: GoogleStrategy },
    ],
    exports: ['AUTH_SERVICE', 'AUTH_GUARD'],
})
export class AuthModule {}

import { Module } from '@nestjs/common';

import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { AuthModule } from '../auth/auth.module';
import { User } from './user.entity';
import { SequelizeModule } from '@nestjs/sequelize';
import { SystemLog } from '../logs/log.entity';
import { Review } from '../reviews/review.entity';
import { AuthService } from '../auth/auth.service';
import { JwtService } from '@nestjs/jwt';
import { TokenBlacklist } from '../auth/token-blacklist.entity';
import { UsersAdminController } from './users-admin.controller';

@Module({
    imports: [
        AuthModule,
        SequelizeModule.forFeature([User, SystemLog, Review, TokenBlacklist]),
    ],
    controllers: [UsersController, UsersAdminController],
    providers: [
        { provide: 'USERS_SERVICE', useClass: UsersService },
        { provide: 'AUTH_SERVICE', useClass: AuthService },
        JwtService,
    ],
})
export class UsersModule {}

import { Module } from '@nestjs/common';

import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { AuthModule } from '../auth/auth.module';
import { UserProfileUpdatedListener } from './listeners/user-profile-updated.listener';
import { User } from './user.entity';
import { SequelizeModule } from '@nestjs/sequelize';

@Module({
    imports: [AuthModule, SequelizeModule.forFeature([User])],
    controllers: [UsersController],
    providers: [
        { provide: 'USERS_SERVICE', useClass: UsersService },
        {
            provide: 'USER_PROFILE_UPDATED_LISTENER',
            useClass: UserProfileUpdatedListener,
        },
    ],
})
export class UsersModule {}

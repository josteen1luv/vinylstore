import { Module } from '@nestjs/common';

import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { AuthModule } from '../auth/auth.module';
import { UserProfileUpdatedListener } from './listeners/user-profile-updated.listener';

@Module({
    imports: [AuthModule],
    controllers: [UsersController],
    providers: [UsersService, UserProfileUpdatedListener],
})
export class UsersModule {}

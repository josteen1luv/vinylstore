import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';

import { UsersModule } from '../users/users.module';
import { PostsModule } from '../posts/posts.module';
import { HealthModule } from '../health/health.module';

@Module({
    imports: [
        UsersModule,
        PostsModule,
        HealthModule,
        EventEmitterModule.forRoot(),
    ],
})
export class AppModule {}

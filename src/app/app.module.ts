import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';

import { UsersModule } from '../users/users.module';
import { PostsModule } from '../posts/posts.module';
import { HealthModule } from '../health/health.module';
import { SequelizeModule } from '@nestjs/sequelize';
import config from '../../config';
import { User } from '../users/user.entity';
import { Post } from '../posts/post.entity';
import { Like } from '../posts/like.entity';

@Module({
    imports: [
        UsersModule,
        PostsModule,
        HealthModule,
        EventEmitterModule.forRoot(),
        SequelizeModule.forRoot({
            ...(process.env.NODE_ENV === 'test'
                ? {
                      dialect: 'sqlite',
                      database: ':memory:',
                      autoLoadModels: true,
                      synchronize: true,
                      logging: false,
                  }
                : config.database),
            models: [User, Post, Like],
        }),
    ],
})
export class AppModule {}

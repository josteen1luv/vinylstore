import { Module } from '@nestjs/common';

import { PostsController } from './posts.controller';
import { AuthModule } from '../auth/auth.module';
import { PostsService } from './posts.service';
import { Post } from './post.entity';
import { Like } from './like.entity';
import { SequelizeModule } from '@nestjs/sequelize';

@Module({
    imports: [AuthModule, SequelizeModule.forFeature([Post, Like])],
    controllers: [PostsController],
    providers: [
        { provide: 'POSTS_SERVICE', useClass: PostsService },
        { provide: 'POSTS_REPOSITORY', useValue: Post },
        { provide: 'LIKES_REPOSITORY', useValue: Like },
    ],
})
export class PostsModule {}

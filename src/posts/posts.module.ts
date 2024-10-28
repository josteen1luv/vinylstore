import { Module } from '@nestjs/common';

import { PostsController } from './posts.controller';
import { AuthModule } from '../auth/auth.module';
import { PostsService } from './posts.service';
import { Post } from './post.entity';
import { Like } from './like.entity';
import { SequelizeModule } from '@nestjs/sequelize';
import { User } from '../users/user.entity';

@Module({
    imports: [AuthModule, SequelizeModule.forFeature([Post, Like, User])],
    controllers: [PostsController],
    providers: [{ provide: 'POSTS_SERVICE', useClass: PostsService }],
})
export class PostsModule {}

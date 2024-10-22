import { Module } from '@nestjs/common';

import { PostsController } from './posts.controller';
import { AuthModule } from '../auth/auth.module';
import { PostsService } from './posts.service';

@Module({
    imports: [AuthModule],
    controllers: [PostsController],
    providers: [{ provide: 'POSTS_SERVICE', useClass: PostsService }],
})
export class PostsModule {}

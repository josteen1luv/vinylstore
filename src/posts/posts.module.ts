import { Module } from '@nestjs/common';

import { PostsController } from './posts.controller';
import { AuthModule } from '../auth/auth.module';
import { PostsService } from './posts.service';

@Module({
    imports: [AuthModule],
    controllers: [PostsController],
    providers: [PostsService],
})
export class PostsModule {}

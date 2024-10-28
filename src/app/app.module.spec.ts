import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from './app.module';
import { UsersModule } from '../users/users.module';
import { PostsModule } from '../posts/posts.module';

describe('AppModule', () => {
    let appModule: TestingModule;

    beforeEach(async () => {
        appModule = await Test.createTestingModule({
            imports: [AppModule, UsersModule, PostsModule],
        }).compile();
    });

    it('should be defined', () => {
        expect(appModule).toBeDefined();
    });

    it('should load UsersModule', () => {
        const usersModule = appModule.get<UsersModule>(UsersModule);
        expect(usersModule).toBeDefined();
    });

    it('should load PostsModule', () => {
        const postsModule = appModule.get<PostsModule>(PostsModule);
        expect(postsModule).toBeDefined();
    });
});

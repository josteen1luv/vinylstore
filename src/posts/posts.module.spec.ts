import { Test, TestingModule } from '@nestjs/testing';
import { PostsModule } from './posts.module';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';
import { SequelizeModule } from '@nestjs/sequelize';
import { Post } from './post.entity';
import { Like } from './like.entity';
import { User } from '../users/user.entity';

const mockPostsService = {};

describe('PostsModule', () => {
    let module: TestingModule;

    beforeEach(async () => {
        module = await Test.createTestingModule({
            imports: [
                PostsModule,
                SequelizeModule.forRoot({
                    dialect: 'sqlite',
                    database: ':memory:',
                    autoLoadModels: true,
                    synchronize: true,
                    logging: false,
                }),
                SequelizeModule.forFeature([Post, Like, User]),
            ],
        })
            .overrideProvider('POSTS_SERVICE')
            .useValue(mockPostsService)
            .compile();
    });

    it('should be defined', () => {
        expect(module).toBeDefined();
    });

    it('should have PostsController defined', () => {
        const controller = module.get<PostsController>(PostsController);
        expect(controller).toBeDefined();
    });

    it('should have PostsService defined', () => {
        const service = module.get<PostsService>('POSTS_SERVICE');
        expect(service).toBeDefined();
    });
});

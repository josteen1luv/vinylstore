import { Test, TestingModule } from '@nestjs/testing';
import { UsersModule } from './users.module';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { UserProfileUpdatedListener } from './listeners/user-profile-updated.listener';
import { SequelizeModule } from '@nestjs/sequelize';
import { User } from './user.entity';
import { Post } from '../posts/post.entity';

const mockUsersService = {};

const mockUserProfileUpdatedListener = {};

describe('UsersModule', () => {
    let module: TestingModule;

    beforeEach(async () => {
        module = await Test.createTestingModule({
            imports: [
                SequelizeModule.forRoot({
                    dialect: 'sqlite',
                    database: ':memory:',
                    autoLoadModels: true,
                    synchronize: true,
                    logging: false,
                }),
                SequelizeModule.forFeature([User, Post]),
                UsersModule,
            ],
        })
            .overrideProvider('USERS_SERVICE')
            .useValue(mockUsersService)
            .overrideProvider('USER_PROFILE_UPDATED_LISTENER')
            .useValue(mockUserProfileUpdatedListener)
            .compile();
    });

    it('should be defined', () => {
        expect(module).toBeDefined();
    });

    it('should have UsersController defined', () => {
        const usersController = module.get<UsersController>(UsersController);
        expect(usersController).toBeDefined();
    });

    it('should have UsersService defined', () => {
        const usersService = module.get<UsersService>('USERS_SERVICE');
        expect(usersService).toBeDefined();
    });

    it('should have UserProfileUpdatedListener defined', () => {
        const listener = module.get<UserProfileUpdatedListener>(
            'USER_PROFILE_UPDATED_LISTENER'
        );
        expect(listener).toBeDefined();
    });
});

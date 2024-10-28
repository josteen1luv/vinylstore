import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthModule } from '../auth/auth.module';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { RegisterUserDto } from './dtos/register-user.dto';
import { LoginUserResponseDto } from './dtos/login-user-response.dto';
import { UserDto } from './dtos/user.dto';
import { UpdateUserDto } from './dtos/update-user.dto';
import { PaginationResponseDto } from '../shared/dtos/pagination.dto';
import { UserWithFirstPostDto } from './dtos/user-with-first-post.dto';

describe('UsersController (Integration)', () => {
    let app: INestApplication;
    let usersService: UsersService;

    beforeEach(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [
                AuthModule,
                JwtModule.register({
                    secret: 'test-secret',
                    signOptions: { expiresIn: '60s' },
                }),
            ],
            controllers: [UsersController],
            providers: [
                {
                    provide: 'USERS_SERVICE',
                    useValue: {
                        registerUser: jest.fn(),
                        loginUser: jest.fn(),
                        getUserProfile: jest.fn(),
                        updateUser: jest.fn(),
                        getUsersWithFirstPost: jest.fn(),
                    },
                },
                {
                    provide: 'AUTH_SERVICE',
                    useValue: {
                        validateToken: jest
                            .fn()
                            .mockReturnValue({ id: 'user-id' }),
                    },
                },
            ],
        }).compile();

        app = moduleFixture.createNestApplication();
        await app.init();
    });

    afterEach(async () => {
        await app.close();
    });

    describe('POST /users/register', () => {
        it('should register a user and return user data', async () => {
            const registerUserDto: RegisterUserDto = {
                email: 'test@example.com',
                password: 'password123',
                firstName: 'Test',
                lastName: 'User',
            };

            const mockUserResponse: UserDto = {
                id: 'user-id',
                email: 'test@example.com',
                firstName: 'Test',
                lastName: 'User',
            };

            usersService = app.get<UsersService>('USERS_SERVICE');
            jest.spyOn(usersService, 'registerUser').mockResolvedValue(
                mockUserResponse
            );

            const response = await request(app.getHttpServer())
                .post('/users/register')
                .send(registerUserDto)
                .expect(201);

            expect(response.body).toEqual(mockUserResponse);
        });
    });

    describe('POST /users/login', () => {
        it('should return a valid login response', async () => {
            const loginUserDto = {
                email: 'test@example.com',
                password: 'password123',
            };

            const mockResponse: LoginUserResponseDto = {
                id: 'user-id',
                email: 'test@example.com',
                firstName: 'Test',
                lastName: 'User',
                token: 'test-token',
            };

            usersService = app.get<UsersService>('USERS_SERVICE');
            jest.spyOn(usersService, 'loginUser').mockResolvedValue(
                mockResponse
            );

            const response = await request(app.getHttpServer())
                .post('/users/login')
                .send(loginUserDto)
                .expect(201);

            expect(response.body).toEqual(mockResponse);
        });
    });

    describe('GET /users/profile', () => {
        it('should return user profile', async () => {
            const mockUserProfile: UserDto = {
                id: 'user-id',
                email: 'test@example.com',
                firstName: 'Test',
                lastName: 'User',
            };

            const token = 'test-token';
            usersService = app.get<UsersService>('USERS_SERVICE');
            jest.spyOn(usersService, 'getUserProfile').mockResolvedValue(
                mockUserProfile
            );

            const response = await request(app.getHttpServer())
                .get('/users/profile')
                .set('Authorization', `Bearer ${token}`)
                .expect(200);

            expect(response.body).toEqual(mockUserProfile);
        });
    });

    describe('GET /users/user-with-first-post', () => {
        it('should return users with their first posts', async () => {
            const mockUser: UserWithFirstPostDto = new UserWithFirstPostDto(
                'user-id',
                {
                    id: 'post-id',
                    title: 'First Post',
                    description: 'Post description',
                    createdAt: new Date().toISOString(),
                },
                5
            ) as UserWithFirstPostDto;

            const mockResponse: PaginationResponseDto<UserWithFirstPostDto> =
                new PaginationResponseDto(
                    [mockUser as UserWithFirstPostDto],
                    1, // Total users
                    1, // Current page
                    10 // Items per page
                );

            const token = 'test-token';

            usersService = app.get<UsersService>('USERS_SERVICE');
            jest.spyOn(usersService, 'getUsersWithFirstPost').mockResolvedValue(
                mockResponse
            );

            const response = await request(app.getHttpServer())
                .get('/users/user-with-first-post')
                .set('Authorization', `Bearer ${token}`)
                .expect(200);

            expect(response.body).toEqual(mockResponse);
        });
    });

    describe('PUT /users/profile', () => {
        it('should update user profile', async () => {
            const updateUserDto: UpdateUserDto = {
                firstName: 'Updated First Name',
                lastName: 'Updated Last Name',
            };

            const mockUpdatedProfile: UserDto = {
                id: 'user-id',
                email: 'test@example.com',
                firstName: 'Updated First Name',
                lastName: 'Updated Last Name',
            };

            const token = 'test-token';
            usersService = app.get<UsersService>('USERS_SERVICE');
            jest.spyOn(usersService, 'updateUser').mockResolvedValue(
                mockUpdatedProfile
            );

            const response = await request(app.getHttpServer())
                .put('/users/profile')
                .set('Authorization', `Bearer ${token}`)
                .send(updateUserDto)
                .expect(200);

            expect(response.body).toEqual(mockUpdatedProfile);
        });
    });
});

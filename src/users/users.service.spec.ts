import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { getModelToken } from '@nestjs/sequelize';
import { User } from './user.entity';
import { HttpException, HttpStatus } from '@nestjs/common';
import bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { RegisterUserDto } from './dtos/register-user.dto';
import { UserDto } from './dtos/user.dto';
import { LoginUserDto } from './dtos/login-user.dto';
import { LoginUserResponseDto } from './dtos/login-user-response.dto';
import { UpdateUserDto } from './dtos/update-user.dto';
import { Pagination } from '../shared/types/pagination';

jest.mock('jsonwebtoken', () => ({
    sign: jest.fn().mockReturnValue('mockedToken'),
}));

describe('UsersService', () => {
    let service: UsersService;
    let userModel: typeof User;
    let eventEmitter: EventEmitter2;

    const mockUserModel = {
        findOne: jest.fn(),
        findByPk: jest.fn(),
        create: jest.fn(),
        sequelize: {
            query: jest.fn(),
        },
    };

    const mockEventEmitter = {
        emit: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                UsersService,
                {
                    provide: getModelToken(User),
                    useValue: mockUserModel,
                },
                {
                    provide: EventEmitter2,
                    useValue: mockEventEmitter,
                },
            ],
        }).compile();

        service = module.get<UsersService>(UsersService);
        userModel = module.get<typeof User>(getModelToken(User));
        eventEmitter = module.get<EventEmitter2>(EventEmitter2);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('registerUser', () => {
        it('should throw an error if the user already exists', async () => {
            mockUserModel.findOne.mockResolvedValueOnce({});
            const registerDto: RegisterUserDto = {
                email: 'test@example.com',
                firstName: 'Test',
                lastName: 'User',
                password: 'password123',
            };

            await expect(service.registerUser(registerDto)).rejects.toThrow(
                new HttpException(
                    `User with email '${registerDto.email}' already exists`,
                    HttpStatus.CONFLICT
                )
            );
        });

        it('should successfully register a new user', async () => {
            mockUserModel.findOne.mockResolvedValueOnce(null);

            const userMock = {
                id: '1',
                email: 'test@example.com',
                firstName: 'Test',
                lastName: 'User',
                password: 'hashedPassword',
            } as User;

            mockUserModel.create.mockResolvedValueOnce({
                id: '1',
                ...new UserDto(userMock),
            });
            const bcryptHashSpy = jest
                .spyOn(bcrypt, 'hash')
                .mockResolvedValue('hashedPassword' as never);
            const registerDto: RegisterUserDto = {
                email: 'test@example.com',
                firstName: 'Test',
                lastName: 'User',
                password: 'password123',
            };

            const result = await service.registerUser(registerDto);

            expect(bcryptHashSpy).toHaveBeenCalledWith(
                registerDto.password,
                expect.anything()
            );
            expect(mockUserModel.create).toHaveBeenCalledWith({
                email: registerDto.email.toLowerCase().trim(),
                firstName: registerDto.firstName,
                lastName: registerDto.lastName,
                password: 'hashedPassword',
            });
            expect(result).toBeInstanceOf(UserDto);
        });
    });

    describe('loginUser', () => {
        it('should throw an error if the user does not exist', async () => {
            mockUserModel.findOne.mockResolvedValueOnce(null);
            const loginDto: LoginUserDto = {
                email: 'test@example.com',
                password: 'password123',
            };

            await expect(service.loginUser(loginDto)).rejects.toThrow(
                new HttpException(
                    'Invalid email or password.',
                    HttpStatus.BAD_REQUEST
                )
            );
        });

        it('should throw an error if the password does not match', async () => {
            mockUserModel.findOne.mockResolvedValueOnce({
                password: 'hashedPassword',
            });
            jest.spyOn(bcrypt, 'compare').mockResolvedValueOnce(false as never);
            const loginDto: LoginUserDto = {
                email: 'test@example.com',
                password: 'password123',
            };

            await expect(service.loginUser(loginDto)).rejects.toThrow(
                new HttpException(
                    'Invalid email or password.',
                    HttpStatus.BAD_REQUEST
                )
            );
        });

        it('should return a valid login response', async () => {
            const loginUserDto: LoginUserDto = {
                email: 'test@example.com',
                password: 'password123',
            };

            const mockUser = {
                id: '1',
                email: 'test@example.com',
                firstName: 'Test',
                lastName: 'User',
                password: 'hashedPassword',
            } as User;

            (userModel.findOne as jest.Mock).mockResolvedValue(mockUser);

            jest.spyOn(bcrypt, 'compare').mockResolvedValueOnce(true as never);

            (jwt.sign as jest.Mock).mockReturnValueOnce('mockedToken');

            const result = await service.loginUser(loginUserDto);

            expect(result).toBeInstanceOf(LoginUserResponseDto);
            expect(result.token).toBe('mockedToken');
            expect(result.email).toBe('test@example.com');
        });
    });

    describe('getUserProfile', () => {
        it('should throw an error if the user does not exist', async () => {
            mockUserModel.findByPk.mockResolvedValueOnce(null);
            const userId = '1';

            await expect(service.getUserProfile(userId)).rejects.toThrow(
                new HttpException(
                    'User with given id not found',
                    HttpStatus.NOT_FOUND
                )
            );
        });

        it('should return the user profile if the user exists', async () => {
            const userProfile = {
                id: '1',
                email: 'test@example.com',
                firstName: 'Test',
                lastName: 'User',
            };
            mockUserModel.findByPk.mockResolvedValueOnce(userProfile);

            const result = await service.getUserProfile('1');

            expect(result).toBeInstanceOf(UserDto);
            expect(result.id).toBe(userProfile.id);
            expect(result.email).toBe(userProfile.email);
            expect(result.firstName).toBe(userProfile.firstName);
            expect(result.lastName).toBe(userProfile.lastName);
        });
    });

    describe('updateUser', () => {
        it('should throw an error if the user does not exist', async () => {
            mockUserModel.findByPk.mockResolvedValueOnce(null);
            const updateUserDto: UpdateUserDto = {
                firstName: 'Test',
                lastName: 'User',
            };
            const userId = '1';

            await expect(
                service.updateUser(updateUserDto, userId)
            ).rejects.toThrow(
                new HttpException('User not found.', HttpStatus.NOT_FOUND)
            );
        });

        it('should update the user and emit an event if the user exists', async () => {
            const existingUser = {
                id: '1',
                email: 'test@example.com',
                firstName: 'OldFirstName',
                lastName: 'OldLastName',
                save: jest.fn(),
            };
            mockUserModel.findByPk.mockResolvedValueOnce(existingUser);
            const updateUserDto: UpdateUserDto = {
                firstName: 'NewFirstName',
                lastName: 'NewLastName',
            };

            const result = await service.updateUser(updateUserDto, '1');

            expect(existingUser.firstName).toBe(updateUserDto.firstName);
            expect(existingUser.lastName).toBe(updateUserDto.lastName);
            expect(existingUser.save).toHaveBeenCalled();
            expect(eventEmitter.emit).toHaveBeenCalledWith('profileUpdated', {
                email: existingUser.email,
                firstName: updateUserDto.firstName,
            });
            expect(result).toBeInstanceOf(UserDto);
        });
    });

    describe('getUsersWithFirstPost', () => {
        it('should return a paginated response with users and their first posts', async () => {
            const mockQueryResult = [
                {
                    userId: '1',
                    postId: '101',
                    title: 'First Post',
                    content: 'Content of the first post',
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    likeCount: 5,
                },
            ];
            const mockCountResult = [{ total: 1 }];
            mockUserModel.sequelize.query
                .mockResolvedValueOnce(mockQueryResult)
                .mockResolvedValueOnce(mockCountResult);

            const paginationParams: Pagination = {
                page: 1,
                limit: 5,
                sortBy: 'createdAt',
                order: 'DESC',
            };

            const result =
                await service.getUsersWithFirstPost(paginationParams);

            expect(result.total).toBe(mockCountResult[0].total);
            expect(result.items.length).toBe(1);
            expect(result.items[0].userId).toBe(mockQueryResult[0].userId);
            expect(result.items[0].firstPost.title).toBe(
                mockQueryResult[0].title
            );
            expect(result.items[0].likeCount).toBe(
                mockQueryResult[0].likeCount
            );
        });

        it('should return an empty response if no users are found', async () => {
            mockUserModel.sequelize.query
                .mockResolvedValueOnce([])
                .mockResolvedValueOnce([{ total: 0 }]);

            const paginationParams: Pagination = {
                page: 1,
                limit: 5,
                sortBy: 'createdAt',
                order: 'DESC',
            };

            const result =
                await service.getUsersWithFirstPost(paginationParams);

            expect(result.total).toBe(0);
            expect(result.items.length).toBe(0);
        });
    });
});

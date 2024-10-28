import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { JwtPayload, sign } from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { EventEmitter2 } from '@nestjs/event-emitter';

import {
    BCRYPT_SALT,
    COUNT_QUERY,
    QUERY_USERS_WITH_FIRST_POST,
} from '../constants';
import { User } from './user.entity';
import { UserDto } from './dtos/user.dto';
import { LoginUserDto } from './dtos/login-user.dto';
import { RegisterUserDto } from './dtos/register-user.dto';
import { LoginUserResponseDto } from './dtos/login-user-response.dto';
import { UpdateUserDto } from './dtos/update-user.dto';
import { InjectModel } from '@nestjs/sequelize';
import { Pagination } from '../shared/types/pagination';
import { PaginationResponseDto } from '../shared/dtos/pagination.dto';
import { UserWithFirstPostDto } from './dtos/user-with-first-post.dto';
import { FirstPostDto } from '../posts/dtos/first-post.dto';
import { QueryTypes } from 'sequelize';
import { UserWithFirstPostRow } from '../shared/types/user-with-first-post';

type CountResult = {
    total: number;
};

@Injectable()
export class UsersService {
    private readonly jwtSecretKey: string;
    constructor(
        private eventEmitter: EventEmitter2,
        @InjectModel(User) private readonly userModel: typeof User
    ) {
        this.jwtSecretKey = process.env.JWT_SECRET_KEY;
    }
    public async registerUser(
        registerUserDto: RegisterUserDto
    ): Promise<UserDto> {
        const existingUser = await this.userModel.findOne({
            where: { email: registerUserDto.email.trim().toLowerCase() },
        });

        if (existingUser) {
            throw new HttpException(
                `User with email '${registerUserDto.email}' already exists`,
                HttpStatus.CONFLICT
            );
        }

        const hashedPassword = await bcrypt.hash(
            registerUserDto.password,
            BCRYPT_SALT
        );

        const newUser = await this.userModel.create({
            email: registerUserDto.email.trim().toLowerCase(),
            firstName: registerUserDto.firstName,
            lastName: registerUserDto.lastName,
            password: hashedPassword,
        });

        return new UserDto(newUser);
    }
    public async loginUser(
        loginUserDto: LoginUserDto
    ): Promise<LoginUserResponseDto> {
        const user = await this.userModel.findOne({
            where: { email: loginUserDto.email },
        });

        if (!user) {
            throw new HttpException(
                'Invalid email or password.',
                HttpStatus.BAD_REQUEST
            );
        }

        const isMatch = await bcrypt.compare(
            loginUserDto.password,
            user.password
        );
        if (!isMatch) {
            throw new HttpException(
                'Invalid email or password.',
                HttpStatus.BAD_REQUEST
            );
        }

        const token = await this.signToken(user);
        return new LoginUserResponseDto(user, token);
    }
    public async getUserProfile(id: string): Promise<UserDto> {
        const user = await this.userModel.findByPk(id);
        if (!user) {
            throw new HttpException(
                'User with given id not found',
                HttpStatus.NOT_FOUND
            );
        }
        return new UserDto(user);
    }
    public async updateUser(
        updateUserDto: UpdateUserDto,
        id: string
    ): Promise<UserDto> {
        const user = await this.userModel.findByPk(id);
        if (!user) {
            throw new HttpException('User not found.', HttpStatus.NOT_FOUND);
        }

        user.firstName = updateUserDto.firstName;
        user.lastName = updateUserDto.lastName;

        await user.save();

        this.eventEmitter.emit('profileUpdated', {
            email: user.email,
            firstName: user.firstName,
        });

        return new UserDto(user);
    }
    private async signToken(user: User) {
        const payload: JwtPayload = {
            id: user.id,
        };

        return sign(payload, this.jwtSecretKey, { expiresIn: '1h' });
    }

    async getUsersWithFirstPost({
        page = 1,
        limit = 5,
        sortBy = 'createdAt',
        order = 'DESC',
    }: Pagination): Promise<PaginationResponseDto<UserWithFirstPostDto>> {
        const offset = (page - 1) * limit;

        const replacements = { limit, offset };

        const result =
            await this.userModel.sequelize.query<UserWithFirstPostRow>(
                QUERY_USERS_WITH_FIRST_POST(sortBy, order),
                {
                    type: QueryTypes.SELECT,
                    replacements,
                }
            );

        const countResult = await this.userModel.sequelize.query<CountResult>(
            COUNT_QUERY,
            {
                type: QueryTypes.SELECT,
            }
        );

        const total = countResult[0]?.total || 0;
        const users = result.map(
            (row: UserWithFirstPostRow): UserWithFirstPostDto => {
                return new UserWithFirstPostDto(
                    row.userId,
                    new FirstPostDto(row),
                    row.likeCount
                );
            }
        );

        return new PaginationResponseDto(users, total, page, limit);
    }
}

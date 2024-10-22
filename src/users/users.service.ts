import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { JwtPayload, sign } from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import fs from 'fs/promises';
import { v4 } from 'uuid';
import { EventEmitter2 } from '@nestjs/event-emitter';

import { BCRYPT_SALT, USERS_FILE_PATH } from '../constants';
import { User } from './user.entity';
import { UserDto } from './dtos/user.dto';
import { LoginUserDto } from './dtos/login-user.dto';
import { RegisterUserDto } from './dtos/register-user.dto';
import { LoginUserResponseDto } from './dtos/login-user-response.dto';
import { UpdateUserDto } from './dtos/update-user.dto';

@Injectable()
export class UsersService {
    private readonly jwtSecretKey: string;
    constructor(private eventEmitter: EventEmitter2) {
        this.jwtSecretKey = process.env.JWT_SECRET_KEY;
    }
    public async registerUser(
        registerUserDto: RegisterUserDto
    ): Promise<UserDto> {
        try {
            const newUser = new User();
            newUser.email = registerUserDto.email.trim().toLowerCase();

            const data: string = await fs.readFile(USERS_FILE_PATH, 'utf-8');
            const users: User[] = JSON.parse(data);
            if (users.find((user: User) => user.email === newUser.email)) {
                throw new HttpException(
                    `User with email '${newUser.email}' already exists`,
                    HttpStatus.CONFLICT
                );
            }
            newUser.id = v4();
            newUser.firstName = registerUserDto.firstName;
            newUser.lastName = registerUserDto.lastName;
            newUser.password = await bcrypt.hash(
                registerUserDto.password,
                BCRYPT_SALT
            );

            users.push(newUser);
            await fs.writeFile(USERS_FILE_PATH, JSON.stringify(users, null, 2));
            return new UserDto(newUser);
        } catch (e) {
            if (e instanceof HttpException) {
                throw e;
            }
            throw new HttpException(e, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    public async loginUser(
        loginUserDto: LoginUserDto
    ): Promise<LoginUserResponseDto> {
        const email = loginUserDto.email;
        const password = loginUserDto.password;

        const data: string = await fs.readFile(USERS_FILE_PATH, 'utf-8');
        const users: User[] = JSON.parse(data);
        const user: User | undefined = users.find(
            (user) => user.email === email
        );
        if (!user) {
            throw new HttpException(
                'Invalid email or password.',
                HttpStatus.BAD_REQUEST
            );
        }
        const isMatch = await bcrypt.compare(password, user.password);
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
        const data: string = await fs.readFile(USERS_FILE_PATH, 'utf-8');
        const users: User[] = JSON.parse(data);
        const user: User | undefined = users.find(
            (user: User) => user.id === id
        );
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
        const data: string = await fs.readFile(USERS_FILE_PATH, 'utf-8');
        const users: User[] = JSON.parse(data);

        const userIndex: number = users.findIndex(
            (user: User) => user.id === id
        );
        if (userIndex === -1) {
            throw new HttpException('User not found.', HttpStatus.NOT_FOUND);
        }

        users[userIndex].firstName = updateUserDto.firstName;
        users[userIndex].lastName = updateUserDto.lastName;

        this.eventEmitter.emit('profileUpdated', {
            email: users[userIndex].email,
            firstName: users[userIndex].firstName,
        });

        await fs.writeFile(USERS_FILE_PATH, JSON.stringify(users, null, 2));
        return new UserDto(users[userIndex]);
    }
    private async signToken(user: User) {
        const payload: JwtPayload = {
            id: user.id,
        };

        return sign(payload, this.jwtSecretKey, { expiresIn: '1h' });
    }
}

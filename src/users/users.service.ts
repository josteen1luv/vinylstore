import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { JwtPayload, sign } from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { EventEmitter2 } from '@nestjs/event-emitter';

import { BCRYPT_SALT } from '../constants';
import { User } from './user.entity';
import { UserDto } from './dtos/user.dto';
import { LoginUserDto } from './dtos/login-user.dto';
import { RegisterUserDto } from './dtos/register-user.dto';
import { LoginUserResponseDto } from './dtos/login-user-response.dto';
import { UpdateUserDto } from './dtos/update-user.dto';
import { InjectModel } from '@nestjs/sequelize';
import { ConfigService } from '@nestjs/config';
import { SystemLog } from '../logs/log.entity';
import { Review } from '../reviews/review.entity';
import { ReviewDto } from '../reviews/dtos/review.dto';

@Injectable()
export class UsersService {
    private readonly jwtSecretKey: string;
    constructor(
        private eventEmitter: EventEmitter2,
        private configService: ConfigService,
        @InjectModel(User) private readonly userModel: typeof User,
        @InjectModel(SystemLog)
        private readonly logModel: typeof SystemLog
    ) {
        this.jwtSecretKey = this.configService.get<string>('jwt.secret');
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
            birthdate: registerUserDto.birthdate,
            avatarUrl: registerUserDto.avatarUrl,
            password: hashedPassword,
        });

        const userDto = new UserDto(newUser);

        await this.logModel.create({
            userId: userDto.id,
            entity: 'User',
            action: 'create',
            data: userDto,
            timestamp: new Date(),
        });
        return userDto;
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
        const user = await this.userModel.findByPk(id, {
            include: [
                {
                    model: Review,
                    as: 'reviews',
                    attributes: ['id', 'content', 'rating', 'createdAt'],
                },
            ],
        });

        const reviews = user.reviews.map((review) => new ReviewDto(review));
        if (!user) {
            throw new HttpException(
                'User with given id not found',
                HttpStatus.NOT_FOUND
            );
        }
        return new UserDto(user, reviews);
    }
    public async updateUser(
        updateUserDto: UpdateUserDto,
        id: string
    ): Promise<UserDto> {
        const user = await this.userModel.findByPk(id);
        if (!user) {
            throw new HttpException('User not found.', HttpStatus.NOT_FOUND);
        }

        await user.update(updateUserDto);

        await this.logModel.create({
            userId: id,
            entity: 'User',
            action: 'update',
            data: user,
            timestamp: new Date(),
        });

        this.eventEmitter.emit('profileUpdated', {
            email: user.email,
            firstName: user.firstName,
        });

        return new UserDto(user);
    }

    public async deleteUser(userId: string): Promise<string> {
        const user = await this.userModel.findByPk(userId);

        if (!user) {
            throw new HttpException('User not found.', HttpStatus.NOT_FOUND);
        }

        await user.destroy();

        await this.logModel.create({
            userId,
            entity: 'User',
            action: 'delete',
            data: user,
            timestamp: new Date(),
        });

        return `You successfully deleted your profile (userId: ${userId}).`;
    }
    private async signToken(user: User) {
        const payload: JwtPayload = {
            id: user.id,
            role: user.role,
        };

        return sign(payload, this.jwtSecretKey, { expiresIn: '1h' });
    }
}

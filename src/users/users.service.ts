import {
    HttpException,
    HttpStatus,
    Inject,
    Injectable,
    NotFoundException,
    UnauthorizedException,
} from '@nestjs/common';
import bcrypt from 'bcrypt';
import { BCRYPT_SALT } from '../constants';
import { User } from './user.entity';
import { UserDto } from './dtos/user.dto';
import { LoginUserDto } from './dtos/login-user.dto';
import { RegisterUserDto } from './dtos/register-user.dto';
import { LoginUserResponseDto } from './dtos/login-user-response.dto';
import { UpdateUserDto } from './dtos/update-user.dto';
import { InjectModel } from '@nestjs/sequelize';
import { SystemLog } from '../logs/log.entity';
import { Review } from '../reviews/review.entity';
import { ReviewDto } from '../reviews/dtos/review.dto';
import { AuthService } from '../auth/auth.service';
import { PurchasedVinyl } from '../vinyls/purchased-vinyl.entity';
import { PurchasedVinylDto } from '../vinyls/dtos/purchased-vinyl.dto';
import { ManageAdminDto } from './dtos/manage-admin.dto';

@Injectable()
export class UsersService {
    constructor(
        @InjectModel(User) private readonly userModel: typeof User,
        @InjectModel(SystemLog)
        private readonly logModel: typeof SystemLog,
        @Inject('AUTH_SERVICE') private readonly authService: AuthService
    ) {}

    private async validateAndFindUserForAdminOperations(
        userId: string,
        email: string
    ) {
        const admin = await this.userModel.findByPk(userId);

        if (admin.email !== 'root@root.com') {
            throw new UnauthorizedException(
                'Only root user can grant admin right'
            );
        }

        const user = await this.userModel.findOne({ where: { email } });

        if (!user) {
            throw new NotFoundException('User does not exist');
        }
        return user;
    }
    public async deleteAdmin(userId: string, manageAdminDto: ManageAdminDto) {
        const { email } = manageAdminDto;
        const user = await this.validateAndFindUserForAdminOperations(
            userId,
            email
        );

        await user.update({ role: 'user' });

        return `Admin rights from ${email} have been revoked successfully`;
    }
    public async addAdmin(userId: string, manageAdminDto: ManageAdminDto) {
        const { email } = manageAdminDto;
        const user = await this.validateAndFindUserForAdminOperations(
            userId,
            email
        );

        await user.update({ role: 'admin' });

        return `Admin rights to ${email} have been granted successfully`;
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

        const token = await this.authService.signToken(user);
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
                {
                    model: PurchasedVinyl,
                    as: 'purchasedVinyls',
                    attributes: ['vinylId', 'name', 'description', 'price'],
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

        const purchasedVinyls = user.purchasedVinyls.map(
            (vinyl) => new PurchasedVinylDto(vinyl)
        );
        return new UserDto(user, reviews, purchasedVinyls);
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

        const userDto = new UserDto(user);

        await this.logModel.create({
            userId: id,
            entity: 'User',
            action: 'update',
            data: userDto,
            timestamp: new Date(),
        });

        return userDto;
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
}

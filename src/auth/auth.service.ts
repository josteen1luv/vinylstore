import {
    HttpException,
    HttpStatus,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { RegisterUserDto } from '../users/dtos/register-user.dto';
import { InjectModel } from '@nestjs/sequelize';
import { User } from '../users/user.entity';
import { JwtPayload } from 'jsonwebtoken';
import { TokenBlacklist } from './token-blacklist.entity';

@Injectable()
export class AuthService {
    private readonly jwtSecretKey: string;
    constructor(
        private readonly jwtService: JwtService,
        private configService: ConfigService,
        @InjectModel(User) private readonly userModel: typeof User,
        @InjectModel(TokenBlacklist)
        private readonly blacklistModel: typeof TokenBlacklist
    ) {
        this.jwtSecretKey = this.configService.get<string>('jwt.secret');
    }
    async blacklistToken(token: string) {
        const decoded: any = this.jwtService.decode(token);

        if (decoded && decoded.exp) {
            const expiresAt = new Date(decoded.exp * 1000); // Convert seconds to milliseconds
            await this.blacklistModel.create({ token, expiresAt });
        }
    }

    async isTokenBlacklisted(token: string): Promise<boolean> {
        const blacklistedToken = await this.blacklistModel.findOne({
            where: { token },
        });
        return !!blacklistedToken;
    }
    public async validateToken(token: string) {
        if (await this.isTokenBlacklisted(token)) {
            throw new UnauthorizedException('Token is blacklisted');
        }

        return this.jwtService.verify(token, {
            secret: this.configService.get<string>('jwt.secret'),
        });
    }

    public async findOrCreateUser(registerUserDto: RegisterUserDto) {
        const [user, created] = await this.userModel.findOrCreate({
            where: { email: registerUserDto.email },
            defaults: {
                firstName: registerUserDto.firstName,
                lastName: registerUserDto.lastName,
                avatarUrl: registerUserDto.avatarUrl,
                birthdate: registerUserDto.birthdate,
                password: registerUserDto.password,
            },
        });

        if (!user) {
            throw new HttpException(
                'User not found or could not be created',
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }

        return { user, created };
    }

    public async signToken(user: User) {
        const payload: JwtPayload = {
            id: user.id,
            role: user.role,
        };

        return this.jwtService.sign(payload, {
            secret: this.jwtSecretKey,
            expiresIn: '1h',
        });
    }
}

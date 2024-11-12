import {
    Body,
    Controller,
    Delete,
    Get,
    HttpStatus,
    Inject,
    Post,
    Put,
    Req,
    Res,
    UseGuards,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
import { UsersService } from './users.service';
import { RegisterUserDto } from './dtos/register-user.dto';
import { LoginUserDto } from './dtos/login-user.dto';
import { UserDto } from './dtos/user.dto';
import { LoginUserResponseDto } from './dtos/login-user-response.dto';
import { UpdateUserDto } from './dtos/update-user.dto';
import { AuthService } from '../auth/auth.service';

@ApiTags('users')
@Controller('users')
export class UsersController {
    constructor(
        @Inject('USERS_SERVICE') private readonly userService: UsersService,
        @Inject('AUTH_SERVICE') private readonly authService: AuthService
    ) {}

    @Post('register')
    @ApiOkResponse({ type: UserDto })
    async register(@Body() registerUserDto: RegisterUserDto): Promise<UserDto> {
        return this.userService.registerUser(registerUserDto);
    }

    @Post('login')
    @ApiOkResponse({ type: LoginUserResponseDto })
    async login(
        @Body() loginUserDto: LoginUserDto
    ): Promise<LoginUserResponseDto> {
        return this.userService.loginUser(loginUserDto);
    }

    @Post('logout')
    @UseGuards(AuthGuard)
    @ApiBearerAuth('access-token')
    async logout(@Req() req: Request, @Res() res: Response): Promise<void> {
        const token = req.headers.authorization?.split(' ')[1];

        if (token) {
            await this.authService.blacklistToken(token);
        }
        const message = 'You successfully logged out.';
        res.status(HttpStatus.OK).json(message);
    }

    @Get('profile')
    @UseGuards(AuthGuard)
    @ApiBearerAuth('access-token')
    @ApiOkResponse({ type: UserDto })
    async getProfile(@Req() req: Request): Promise<UserDto> {
        const id: string = req.user.id;
        return this.userService.getUserProfile(id);
    }

    @Put('profile')
    @UseGuards(AuthGuard)
    @ApiBearerAuth('access-token')
    @ApiOkResponse({ type: UserDto })
    async updateProfile(
        @Req() req: Request,
        @Body() updateUserDto: UpdateUserDto
    ): Promise<UserDto> {
        const id = req.user.id;
        return this.userService.updateUser(updateUserDto, id);
    }

    @Delete('profile')
    @UseGuards(AuthGuard)
    @ApiBearerAuth('access-token')
    async deleteProfile(
        @Req() req: Request,
        @Res() res: Response
    ): Promise<void> {
        const id = req.user.id;
        const message = await this.userService.deleteUser(id);

        const token = req.headers.authorization?.split(' ')[1];

        if (token) {
            await this.authService.blacklistToken(token);
        }

        res.status(HttpStatus.OK).json(message);
    }
}

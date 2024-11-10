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

@ApiTags('users')
@Controller('users')
export class UsersController {
    constructor(
        @Inject('USERS_SERVICE') private readonly userService: UsersService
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

        res.status(HttpStatus.OK).json(message);
    }
}

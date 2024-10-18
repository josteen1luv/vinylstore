import {
    Body,
    Controller,
    Get,
    Post,
    Put,
    Req,
    UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { ApiBearerAuth, ApiOkResponse } from '@nestjs/swagger';

import { AuthGuard } from '../auth/auth.guard';
import { UsersService } from './users.service';
import { RegisterUserDto } from './dtos/register-user.dto';
import { LoginUserDto } from './dtos/login-user.dto';
import { UserDto } from './dtos/user.dto';
import { LoginUserResponseDto } from './dtos/login-user-response.dto';
import { UpdateUserDto } from './dtos/update-user.dto';

@Controller('users')
export class UsersController {
    constructor(private readonly userService: UsersService) {}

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
}

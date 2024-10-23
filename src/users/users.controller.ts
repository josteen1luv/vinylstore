import {
    Body,
    Controller,
    Get,
    Inject,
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
import { PaginationQuery } from '../shared/decorators/pagination.decorator';
import { Pagination } from '../shared/types/pagination';
import { ApiPaginationQuery } from '../shared/decorators/swagger-pagination.decorator';
import { PaginationResponseDto } from '../shared/dtos/pagination.dto';
import { UserWithFirstPostDto } from './dtos/user-with-first-post.dto';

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

    @Get('user-with-first-post')
    @UseGuards(AuthGuard)
    @ApiBearerAuth('access-token')
    @ApiPaginationQuery()
    @ApiOkResponse({
        type: PaginationResponseDto,
    })
    async getUsersWithFirstPost(
        @PaginationQuery()
        pagination: Pagination
    ): Promise<PaginationResponseDto<UserWithFirstPostDto>> {
        return this.userService.getUsersWithFirstPost(pagination);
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

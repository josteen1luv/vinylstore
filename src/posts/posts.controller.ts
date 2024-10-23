import {
    Body,
    Controller,
    Delete,
    Get,
    HttpStatus,
    Inject,
    Param,
    Post,
    Put,
    Req,
    Res,
    UseGuards,
} from '@nestjs/common';
import { Request, Response } from 'express';
import {
    ApiBearerAuth,
    ApiOkResponse,
    ApiOperation,
    ApiParam,
} from '@nestjs/swagger';

import { AuthGuard } from '../auth/auth.guard';
import { PostsService } from './posts.service';
import { PostDto } from './dtos/post.dto';
import { CreatePostDto } from './dtos/create-post.dto';
import { UpdatePostDto } from './dtos/update-post.dto';
import { PaginationResponseDto } from '../shared/dtos/pagination.dto';
import { ApiPaginationQuery } from '../shared/decorators/swagger-pagination.decorator';
import { PaginationQuery } from '../shared/decorators/pagination.decorator';
import { Pagination } from '../shared/types/pagination';

@Controller('posts')
@UseGuards(AuthGuard)
export class PostsController {
    constructor(
        @Inject('POSTS_SERVICE') private readonly postsService: PostsService
    ) {}

    @Get()
    @ApiBearerAuth('access-token')
    @ApiOperation({ summary: 'Get all posts with pagination' })
    @ApiPaginationQuery()
    @ApiOkResponse({
        type: PaginationResponseDto,
    })
    async getAllPosts(
        @PaginationQuery()
        pagination: Pagination
    ): Promise<PaginationResponseDto<PostDto>> {
        return this.postsService.getAllPosts(pagination);
    }

    @Get(':postId')
    @ApiBearerAuth('access-token')
    @ApiParam({ name: 'postId', required: true, description: 'ID of the post' })
    @ApiOkResponse({ type: PostDto })
    async getPostById(@Param('postId') postId: string): Promise<PostDto> {
        return this.postsService.getPostById(postId);
    }

    @Get('by-user/me')
    @ApiBearerAuth('access-token')
    @ApiOperation({ summary: 'Get my posts with pagination' })
    @ApiPaginationQuery()
    @ApiOkResponse({
        type: PaginationResponseDto,
    })
    async getAuthenticatedUserPosts(
        @PaginationQuery()
        pagination: Pagination,
        @Req() req: Request
    ): Promise<PaginationResponseDto<PostDto>> {
        const userId: string = req.user.id;
        return this.postsService.getPostByUser(pagination, userId);
    }

    @Get('by-user/:userId')
    @ApiBearerAuth('access-token')
    @ApiParam({ name: 'userId', required: true, description: 'ID of the user' })
    @ApiOperation({ summary: 'Get user posts with pagination' })
    @ApiPaginationQuery()
    @ApiOkResponse({
        type: PaginationResponseDto,
    })
    async getUserPosts(
        @PaginationQuery()
        pagination: Pagination,
        @Param('userId') userId: string
    ): Promise<PaginationResponseDto<PostDto>> {
        return this.postsService.getPostByUser(pagination, userId);
    }

    @Post()
    @ApiBearerAuth('access-token')
    @ApiOkResponse({ type: PostDto })
    async createPost(
        @Req() req: Request,
        @Body() createPostDto: CreatePostDto
    ): Promise<PostDto> {
        const userId: string = req.user.id;
        return this.postsService.createPost(createPostDto, userId);
    }

    @Put(':postId')
    @ApiBearerAuth('access-token')
    @ApiParam({ name: 'postId', required: true, description: 'ID of the post' })
    @ApiOkResponse({ type: PostDto })
    async updatePost(
        @Req() req: Request,
        @Param('postId') postId: string,
        @Body() updatePostDto: UpdatePostDto
    ): Promise<PostDto> {
        const userId: string = req.user.id;
        return this.postsService.updatePost(updatePostDto, postId, userId);
    }

    @Delete(':postId')
    @ApiParam({ name: 'postId', required: true, description: 'ID of the post' })
    @ApiBearerAuth('access-token')
    async deletePost(
        @Req() req: Request,
        @Param('postId') postId: string,
        @Res() res: Response
    ): Promise<void> {
        const userId: string = req.user.id;
        await this.postsService.deletePost(postId, userId);
        res.status(HttpStatus.OK).json({
            message: 'Post deleted successfully.',
        });
    }

    @Put('/like/:postId')
    @ApiBearerAuth('access-token')
    @ApiParam({ name: 'postId', required: true, description: 'ID of the post' })
    async LikePost(
        @Req() req: Request,
        @Param('postId') postId: string,
        @Res() res: Response
    ): Promise<void> {
        const userId: string = req.user.id;
        const message = await this.postsService.likePost(postId, userId);
        res.status(HttpStatus.OK).json({
            message,
        });
    }
}

import {
    Body,
    Controller,
    Delete,
    Get,
    HttpStatus,
    Param,
    Post,
    Put,
    Req,
    Res,
    UseGuards,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiBearerAuth, ApiOkResponse, ApiParam } from '@nestjs/swagger';

import { AuthGuard } from '../auth/auth.guard';
import { PostsService } from './posts.service';
import { PostDto } from './dtos/post.dto';
import { CreatePostDto } from './dtos/create-post.dto';
import { UpdatePostDto } from './dtos/update-post.dto';

@Controller('posts')
export class PostsController {
    constructor(private readonly postsService: PostsService) {}

    @Get()
    @UseGuards(AuthGuard)
    @ApiBearerAuth('access-token')
    @ApiOkResponse({ type: [PostDto] })
    async getAllPosts(): Promise<PostDto[]> {
        return this.postsService.getAllPosts();
    }
    @Get(':postId')
    @UseGuards(AuthGuard)
    @ApiBearerAuth('access-token')
    @ApiParam({ name: 'postId', required: true, description: 'ID of the post' })
    @ApiOkResponse({ type: PostDto })
    async getPostById(@Param('postId') postId: string): Promise<PostDto> {
        return this.postsService.getPostById(postId);
    }

    @Get('by-user/me')
    @UseGuards(AuthGuard)
    @ApiBearerAuth('access-token')
    @ApiOkResponse({ type: [PostDto] })
    async getAuthenticatedUserPosts(@Req() req: Request): Promise<PostDto[]> {
        const userId: string = req.user.id;
        return this.postsService.getPostByUser(userId);
    }

    @Get('by-user/:userId')
    @UseGuards(AuthGuard)
    @ApiBearerAuth('access-token')
    @ApiParam({ name: 'userId', required: true, description: 'ID of the user' })
    @ApiOkResponse({ type: [PostDto] })
    async getUserPosts(@Param('userId') userId: string): Promise<PostDto[]> {
        return this.postsService.getPostByUser(userId);
    }

    @Post()
    @UseGuards(AuthGuard)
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
    @UseGuards(AuthGuard)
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
    @UseGuards(AuthGuard)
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
    @UseGuards(AuthGuard)
    async LikePost(
        @Req() req: Request,
        @Param('postId') postId: string,
        @Res() res: Response
    ): Promise<void> {
        const userId: string = req.user.id;
        const message = await this.postsService.LikePost(postId, userId);
        res.status(HttpStatus.OK).json({
            message,
        });
    }
}

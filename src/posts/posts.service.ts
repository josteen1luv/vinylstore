import { HttpException, HttpStatus, Injectable } from '@nestjs/common';

import { Post } from './post.entity';
import { PostDto } from './dtos/post.dto';
import { CreatePostDto } from './dtos/create-post.dto';
import { UpdatePostDto } from './dtos/update-post.dto';
import { User } from '../users/user.entity';
import { Like } from './like.entity';
import { InjectModel } from '@nestjs/sequelize';
import { PaginationResponseDto } from '../shared/dtos/pagination.dto';
import { Pagination } from '../shared/types/pagination';

@Injectable()
export class PostsService {
    constructor(
        @InjectModel(Post)
        private readonly postModel: typeof Post,
        @InjectModel(Like)
        private readonly likeModel: typeof Like,
        @InjectModel(User) private readonly userModel: typeof User
    ) {}

    public async getAllPosts({
        page = 1,
        limit = 5,
        sortBy = 'createdAt',
        order = 'DESC',
    }: Pagination): Promise<PaginationResponseDto<PostDto>> {
        const { count, rows } = await this.postModel.findAndCountAll({
            order: [[sortBy, order]],
            limit,
            offset: (page - 1) * limit,
        });

        const posts = rows.map((post: Post) => new PostDto(post));
        return { items: posts, total: count, page, limit };
    }
    public async getPostById(postId: string): Promise<PostDto> {
        const post = await this.postModel.findByPk(postId);
        if (!post) {
            throw new HttpException(
                'Post with given id not found',
                HttpStatus.NOT_FOUND
            );
        }
        return new PostDto(post);
    }
    public async getPostByUser(
        {
            page = 1,
            limit = 5,
            sortBy = 'createdAt',
            order = 'DESC',
        }: Pagination,
        userId: string
    ): Promise<PaginationResponseDto<PostDto>> {
        const user = await this.userModel.findByPk(userId);
        if (!user) {
            throw new HttpException(
                'User with given id not found',
                HttpStatus.NOT_FOUND
            );
        }

        const { count, rows } = await this.postModel.findAndCountAll({
            where: { authorId: userId },
            order: [[sortBy, order]],
            limit,
            offset: (page - 1) * limit,
        });

        const posts = rows.map((post: Post) => new PostDto(post));
        return { items: posts, total: count, page, limit };
    }
    public async createPost(
        createPostDto: CreatePostDto,
        userId: string
    ): Promise<PostDto> {
        const newPost = await this.postModel.create({
            title: createPostDto.title,
            description: createPostDto.description,
            authorId: userId,
        });
        return new PostDto(newPost);
    }
    public async updatePost(
        updatePostDto: UpdatePostDto,
        postId: string,
        userId: string
    ): Promise<PostDto> {
        const post = await this.findPost(postId);
        if (post.authorId !== userId) {
            throw new HttpException(
                'Not authorized to update this post',
                HttpStatus.UNAUTHORIZED
            );
        }

        post.title = updatePostDto.title;
        post.description = updatePostDto.description;
        await post.save();

        return new PostDto(post);
    }
    public async deletePost(postId: string, userId: string): Promise<void> {
        const post = await this.findPost(postId);
        if (post.authorId !== userId) {
            throw new HttpException(
                'Not authorized to delete this post',
                HttpStatus.UNAUTHORIZED
            );
        }

        await post.destroy();
    }

    public async likePost(postId: string, userId: string): Promise<string> {
        await this.findPost(postId);

        const existingLike = await this.likeModel.findOne({
            where: { postId, userId },
        });

        if (existingLike) {
            await existingLike.destroy();
            return `You successfully removed like on this post (postId: ${postId}).`;
        }

        await this.likeModel.create({
            postId,
            userId,
        });
        return `You successfully liked this post (postId: ${postId}).`;
    }
    private async findPost(postId: string): Promise<Post> {
        const post = await this.postModel.findByPk(postId);
        if (!post) {
            throw new HttpException(
                'Post with given id not found',
                HttpStatus.NOT_FOUND
            );
        }
        return post;
    }
}

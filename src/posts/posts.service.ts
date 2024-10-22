import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { promises as fs } from 'fs';
import { v4 } from 'uuid';

import { Post } from './post.entity';
import {
    LIKES_FILE_PATH,
    POSTS_FILE_PATH,
    USERS_FILE_PATH,
} from '../constants';
import { PostDto } from './dtos/post.dto';
import { CreatePostDto } from './dtos/create-post.dto';
import { UpdatePostDto } from './dtos/update-post.dto';
import { User } from '../users/user.entity';
import { Like } from './like.entity';

@Injectable()
export class PostsService {
    public async getAllPosts(): Promise<PostDto[]> {
        const data: string = await fs.readFile(POSTS_FILE_PATH, 'utf-8');
        const posts: Post[] = JSON.parse(data);
        return posts.map((post: Post) => new PostDto(post));
    }
    public async getPostById(postId: string): Promise<PostDto> {
        const post = await this.findPost(postId);
        return new PostDto(post);
    }
    public async getPostByUser(userId: string): Promise<PostDto[]> {
        const userData: string = await fs.readFile(USERS_FILE_PATH, 'utf-8');
        const users: User[] = JSON.parse(userData);
        const isUser: User | undefined = users.find(
            (user) => user.id === userId
        );
        if (!isUser) {
            throw new HttpException(
                'User with given id not found',
                HttpStatus.NOT_FOUND
            );
        }
        const postData: string = await fs.readFile(POSTS_FILE_PATH, 'utf-8');
        const posts: Post[] = JSON.parse(postData);
        const filteredPosts: Post[] = posts.filter(
            (post) => post.authorId === userId
        );
        return filteredPosts.map((post: Post) => new PostDto(post));
    }
    public async createPost(
        createPostDto: CreatePostDto,
        userId: string
    ): Promise<PostDto> {
        const data: string = await fs.readFile(POSTS_FILE_PATH, 'utf-8');
        const posts: Post[] = JSON.parse(data);

        const newPost = new Post();
        newPost.id = v4();
        newPost.title = createPostDto.title;
        newPost.description = createPostDto.description;
        newPost.createdAt = new Date().toISOString();
        newPost.authorId = userId;

        posts.push(newPost);

        await fs.writeFile(POSTS_FILE_PATH, JSON.stringify(posts, null, 2));

        return new PostDto(newPost);
    }
    public async updatePost(
        updatePostDto: UpdatePostDto,
        postId: string,
        userId: string
    ): Promise<PostDto> {
        const data: string = await fs.readFile(POSTS_FILE_PATH, 'utf-8');
        const posts: Post[] = JSON.parse(data);

        const postIndex = this.findPostIndex(posts, postId, userId);
        posts[postIndex].title = updatePostDto.title;
        posts[postIndex].description = updatePostDto.description;

        await fs.writeFile(POSTS_FILE_PATH, JSON.stringify(posts, null, 2));

        return new PostDto(posts[postIndex]);
    }
    public async deletePost(postId: string, userId: string): Promise<void> {
        const data: string = await fs.readFile(POSTS_FILE_PATH, 'utf-8');
        const posts: Post[] = JSON.parse(data);
        const postIndex = this.findPostIndex(posts, postId, userId);

        const filteredPosts: Post[] = posts.filter(
            (post: Post) => post.id !== posts[postIndex].id
        );
        await fs.writeFile(
            POSTS_FILE_PATH,
            JSON.stringify(filteredPosts, null, 2)
        );
    }
    private findPostIndex(
        posts: Post[],
        postId: string,
        userId: string
    ): number {
        const postIndex = posts.findIndex((post) => post.id === postId);
        if (postIndex === -1) {
            throw new HttpException(
                'Post with given id not found',
                HttpStatus.NOT_FOUND
            );
        }
        const isOwner = posts[postIndex].authorId === userId;
        if (!isOwner) {
            throw new HttpException(
                'Not authorized to update this post',
                HttpStatus.UNAUTHORIZED
            );
        }
        return postIndex;
    }
    public async likePost(postId: string, userId: string): Promise<string> {
        await this.findPost(postId);

        const likeData: string = await fs.readFile(LIKES_FILE_PATH, 'utf-8');
        const likes: Like[] = JSON.parse(likeData);
        const LikeByUser: Like | undefined = likes
            .filter((like) => like.postId === postId)
            .find((like) => like.userId === userId);
        if (LikeByUser) {
            const filteredLikes = likes.filter(
                (like) => like.id !== LikeByUser.id
            );
            await fs.writeFile(
                LIKES_FILE_PATH,
                JSON.stringify(filteredLikes, null, 2)
            );
            return `You successfully removed like on this post (postId: ${postId}).`;
        }
        const newLike = new Like();
        newLike.id = v4();
        newLike.postId = postId;
        newLike.userId = userId;

        likes.push(newLike);
        await fs.writeFile(LIKES_FILE_PATH, JSON.stringify(likes, null, 2));
        return `You successfully liked this post (postId: ${postId}).`;
    }
    private async findPost(postId: string): Promise<Post> {
        const postData: string = await fs.readFile(POSTS_FILE_PATH, 'utf-8');
        const posts: Post[] = JSON.parse(postData);
        const post: Post = posts.find((post) => post.id === postId);
        if (!post) {
            throw new HttpException(
                'Post with given id not found',
                HttpStatus.NOT_FOUND
            );
        }
        return post;
    }
}

import { Test, TestingModule } from '@nestjs/testing';
import { HttpException, HttpStatus } from '@nestjs/common';
import { PostsService } from './posts.service';
import { Post } from './post.entity';
import { Like } from './like.entity';
import { CreatePostDto } from './dtos/create-post.dto';
import { UpdatePostDto } from './dtos/update-post.dto';
import { PaginationResponseDto } from '../shared/dtos/pagination.dto';
import { PostDto } from './dtos/post.dto';
import { getModelToken } from '@nestjs/sequelize';
import { User } from '../users/user.entity';

const mockPostModel = {
    create: jest.fn(),
    findByPk: jest.fn(),
    findAndCountAll: jest.fn(),
};

const mockLikeModel = {
    findOne: jest.fn(),
    create: jest.fn(),
};

const mockUserModel = {
    findByPk: jest.fn(),
};

describe('PostsService', () => {
    let postsService: PostsService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                PostsService,
                {
                    provide: getModelToken(Post),
                    useValue: mockPostModel,
                },
                {
                    provide: getModelToken(Like),
                    useValue: mockLikeModel,
                },
                {
                    provide: getModelToken(User),
                    useValue: mockUserModel,
                },
            ],
        }).compile();

        postsService = module.get<PostsService>(PostsService);
    });

    it('should be defined', () => {
        expect(postsService).toBeDefined();
    });

    describe('getAllPosts', () => {
        it('should return paginated posts', async () => {
            const mockPosts = [
                {
                    id: '1',
                    title: 'Post 1',
                    description: 'Description 1',
                    authorId: 'userId',
                    createdAt: new Date(),
                },
            ];
            mockPostModel.findAndCountAll.mockResolvedValueOnce({
                count: 1,
                rows: mockPosts,
            });

            const result: PaginationResponseDto<PostDto> =
                await postsService.getAllPosts({ page: 1, limit: 5 });
            expect(result).toEqual({
                items: mockPosts.map((post) => new PostDto(post as Post)),
                total: 1,
                page: 1,
                limit: 5,
            });
        });
    });

    describe('getPostById', () => {
        it('should return a post by ID', async () => {
            const mockPost = {
                id: '1',
                title: 'Post 1',
                description: 'Description 1',
                authorId: 'userId',
                createdAt: new Date(),
            };
            mockPostModel.findByPk.mockResolvedValueOnce(mockPost);

            const result = await postsService.getPostById('1');
            expect(result).toEqual(new PostDto(mockPost as Post));
        });

        it('should throw an error if post not found', async () => {
            mockPostModel.findByPk.mockResolvedValueOnce(null);

            await expect(postsService.getPostById('999')).rejects.toThrow(
                new HttpException(
                    'Post with given id not found',
                    HttpStatus.NOT_FOUND
                )
            );
        });
    });

    describe('createPost', () => {
        it('should create a new post', async () => {
            const createPostDto: CreatePostDto = {
                title: 'New Post',
                description: 'New Description',
            };
            const mockPost = {
                id: '1',
                ...createPostDto,
                authorId: 'userId',
                createdAt: new Date(),
            };
            mockPostModel.create.mockResolvedValueOnce(mockPost);

            const result = await postsService.createPost(
                createPostDto,
                'userId'
            );
            expect(result).toEqual(new PostDto(mockPost as Post));
            expect(mockPostModel.create).toHaveBeenCalledWith({
                ...createPostDto,
                authorId: 'userId',
            });
        });
    });

    describe('updatePost', () => {
        it('should update an existing post', async () => {
            const updatePostDto: UpdatePostDto = {
                title: 'Updated Title',
                description: 'Updated Description',
            };
            const mockPost = {
                id: '1',
                authorId: 'userId',
                title: 'Old Title',
                description: 'Old Description',
                createdAt: new Date(),
                save: jest.fn(),
            };
            mockPostModel.findByPk.mockResolvedValueOnce(mockPost);

            const result = await postsService.updatePost(
                updatePostDto,
                '1',
                'userId'
            );
            const updatedPost = {
                ...updatePostDto,
                authorId: mockPost.authorId,
                id: mockPost.id,
                createdAt: mockPost.createdAt,
            };
            expect(result).toEqual(new PostDto(updatedPost as Post));
            expect(mockPost.title).toEqual(updatePostDto.title);
            expect(mockPost.description).toEqual(updatePostDto.description);
            expect(mockPost.save).toHaveBeenCalled();
        });
    });

    describe('getPostByUser', () => {
        it('should return paginated posts for a user', async () => {
            const mockPosts: Partial<Post>[] = [
                {
                    id: '1',
                    title: 'User Post',
                    description: 'User Description',
                    authorId: 'userId',
                    createdAt: new Date(),
                },
            ];
            const mockUserId = 'userId';

            mockUserModel.findByPk.mockResolvedValueOnce({ id: mockUserId });
            mockPostModel.findAndCountAll.mockResolvedValueOnce({
                count: 1,
                rows: mockPosts,
            });

            const result = await postsService.getPostByUser(
                { page: 1, limit: 5 },
                mockUserId
            );

            expect(result).toEqual({
                items: mockPosts.map((post) => new PostDto(post as Post)),
                total: 1,
                page: 1,
                limit: 5,
            });
            expect(mockUserModel.findByPk).toHaveBeenCalledWith(mockUserId);
            expect(mockPostModel.findAndCountAll).toHaveBeenCalled();
        });

        it('should throw an error if the user is not found', async () => {
            const mockUserId = 'userId';

            mockUserModel.findByPk.mockResolvedValueOnce(null);

            await expect(
                postsService.getPostByUser({ page: 1, limit: 5 }, mockUserId)
            ).rejects.toThrow(
                new HttpException(
                    'User with given id not found',
                    HttpStatus.NOT_FOUND
                )
            );
            expect(mockUserModel.findByPk).toHaveBeenCalledWith(mockUserId);
        });
    });
});

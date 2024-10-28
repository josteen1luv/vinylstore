import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dtos/create-post.dto';
import { UpdatePostDto } from './dtos/update-post.dto';
import { PostDto } from './dtos/post.dto';
import { PaginationResponseDto } from '../shared/dtos/pagination.dto';

describe('PostsController (Integration)', () => {
    let app: INestApplication;
    let postsService: PostsService;

    beforeEach(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [
                JwtModule.register({
                    secret: 'test-secret',
                    signOptions: { expiresIn: '60s' },
                }),
            ],
            controllers: [PostsController],
            providers: [
                {
                    provide: 'POSTS_SERVICE',
                    useValue: {
                        getAllPosts: jest.fn(),
                        getPostById: jest.fn(),
                        getPostByUser: jest.fn(),
                        createPost: jest.fn(),
                        updatePost: jest.fn(),
                        deletePost: jest.fn(),
                        likePost: jest.fn(),
                    },
                },
                {
                    provide: 'AUTH_SERVICE',
                    useValue: {
                        validateToken: jest
                            .fn()
                            .mockReturnValue({ id: 'user-id' }),
                    },
                },
            ],
        }).compile();

        app = moduleFixture.createNestApplication();
        await app.init();
    });

    afterEach(async () => {
        await app.close();
    });

    describe('GET /posts', () => {
        it('should return a paginated list of posts', async () => {
            const mockPosts: PostDto[] = [
                {
                    id: 'post-id-1',
                    title: 'Post 1',
                    description: 'Content 1',
                    authorId: 'author-id-1',
                    createdAt: new Date().toISOString(),
                },
                {
                    id: 'post-id-2',
                    title: 'Post 2',
                    description: 'Content 2',
                    authorId: 'author-id-2',
                    createdAt: new Date().toISOString(),
                },
            ];

            const mockResponse: PaginationResponseDto<PostDto> = {
                items: mockPosts,
                total: 2,
                page: 1,
                limit: 10,
            };

            postsService = app.get<PostsService>('POSTS_SERVICE');
            jest.spyOn(postsService, 'getAllPosts').mockResolvedValue(
                mockResponse
            );

            const response = await request(app.getHttpServer())
                .get('/posts')
                .set('Authorization', `Bearer test-token`)
                .expect(200);

            expect(response.body).toEqual(mockResponse);
        });
    });

    describe('POST /posts', () => {
        it('should create a post and return the post data', async () => {
            const createPostDto: CreatePostDto = {
                title: 'New Post',
                description: 'Post content',
            };

            const mockPostResponse: PostDto = {
                id: 'post-id',
                title: 'New Post',
                description: 'Post content',
                authorId: 'author-id',
                createdAt: new Date().toISOString(),
            };

            postsService = app.get<PostsService>('POSTS_SERVICE');
            jest.spyOn(postsService, 'createPost').mockResolvedValue(
                mockPostResponse
            );

            const response = await request(app.getHttpServer())
                .post('/posts')
                .set('Authorization', `Bearer test-token`)
                .send(createPostDto)
                .expect(201);

            expect(response.body).toEqual(mockPostResponse);
        });
    });

    describe('GET /posts/:postId', () => {
        it('should return a single post by ID', async () => {
            const mockPostResponse: PostDto = {
                id: 'post-id',
                title: 'Post Title',
                description: 'Post Content',
                authorId: 'author-id',
                createdAt: new Date().toISOString(),
            };

            postsService = app.get<PostsService>('POSTS_SERVICE');
            jest.spyOn(postsService, 'getPostById').mockResolvedValue(
                mockPostResponse
            );

            const response = await request(app.getHttpServer())
                .get('/posts/post-id')
                .set('Authorization', `Bearer test-token`)
                .expect(200);

            expect(response.body).toEqual(mockPostResponse);
        });
    });

    describe('PUT /posts/:postId', () => {
        it('should update a post and return the updated post data', async () => {
            const updatePostDto: UpdatePostDto = {
                title: 'Updated Post',
                description: 'Updated Content',
            };

            const mockUpdatedPostResponse: PostDto = {
                id: 'post-id',
                title: 'Updated Post',
                description: 'Updated Content',
                authorId: 'author-id',
                createdAt: new Date().toISOString(),
            };

            postsService = app.get<PostsService>('POSTS_SERVICE');
            jest.spyOn(postsService, 'updatePost').mockResolvedValue(
                mockUpdatedPostResponse
            );

            const response = await request(app.getHttpServer())
                .put('/posts/post-id')
                .set('Authorization', `Bearer test-token`)
                .send(updatePostDto)
                .expect(200);

            expect(response.body).toEqual(mockUpdatedPostResponse);
        });
    });

    describe('DELETE /posts/:postId', () => {
        it('should delete a post and return a success message', async () => {
            postsService = app.get<PostsService>('POSTS_SERVICE');
            jest.spyOn(postsService, 'deletePost').mockResolvedValue(undefined);

            const response = await request(app.getHttpServer())
                .delete('/posts/post-id')
                .set('Authorization', `Bearer test-token`)
                .expect(200);

            expect(response.body).toEqual({
                message: 'Post deleted successfully.',
            });
        });
    });
});

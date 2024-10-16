import { promises as fs } from 'fs';
import { v4 } from 'uuid';
import createPostDto from '../dtos/post-dto';
import { POST_FILE_PATH, RESPONSE_STATUS } from '../constants';
import { Post, PostDTO } from '../types/entities/post';
import { ResponseStatus } from '../types/response-status';

type FindIndexArgs = {
    posts: Post[];
    postId: string;
    userId: string;
};
type FindIndexResult = {
    postIndex: number | null;
    status: ResponseStatus;
    message: string | null;
};

type UpdatedPostResult = {
    post: PostDTO | null;
    status: ResponseStatus;
    message: string | null;
};
type DeletedPostResult = {
    fulfilled: boolean;
    status: ResponseStatus;
    message: string | null;
};

const findIndex = ({
    posts,
    postId,
    userId,
}: FindIndexArgs): FindIndexResult => {
    const result = posts.findIndex((post) => post.id === postId);
    if (result === -1) {
        return {
            postIndex: null,
            status: RESPONSE_STATUS.NOT_FOUND,
            message: 'Post not found',
        };
    }
    const isOwner = posts[result].authorId === userId;
    if (!isOwner) {
        return {
            postIndex: null,
            status: RESPONSE_STATUS.UNAUTHORIZED,
            message: 'Not authorized to manage this post',
        };
    }
    return { postIndex: result, status: RESPONSE_STATUS.OK, message: null };
};

const postService = {
    createPost: async (
        userId: string,
        title: string,
        description: string
    ): Promise<PostDTO> => {
        const data: string = await fs.readFile(POST_FILE_PATH, 'utf-8');
        const posts: Post[] = JSON.parse(data);

        const newPost: Post = {
            id: v4(),
            title,
            description,
            createdAt: new Date().toISOString(),
            authorId: userId,
        };

        posts.push(newPost);
        await fs.writeFile(POST_FILE_PATH, JSON.stringify(posts, null, 2));

        return createPostDto(newPost);
    },
    getUserPosts: async (userId: string): Promise<PostDTO[]> => {
        const data: string = await fs.readFile(POST_FILE_PATH, 'utf-8');
        const posts: Post[] = JSON.parse(data);
        const filteredPosts: Post[] = posts.filter(
            (post) => post.authorId === userId
        );
        return filteredPosts.map(createPostDto);
    },
    getPostById: async (postId: string): Promise<PostDTO | null> => {
        const data: string = await fs.readFile(POST_FILE_PATH, 'utf-8');
        const posts: Post[] = JSON.parse(data);
        const post: Post | undefined = posts.find((post) => post.id === postId);

        if (!post) {
            return null;
        }
        return createPostDto(post);
    },
    updatePost: async (
        userId: string,
        postId: string,
        title: string,
        description: string
    ): Promise<UpdatedPostResult> => {
        const data = await fs.readFile(POST_FILE_PATH, 'utf-8');
        const posts = JSON.parse(data);

        const { postIndex, status, message } = findIndex({
            posts,
            postId,
            userId,
        });
        if (postIndex) {
            posts[postIndex].title = title;
            posts[postIndex].description = description;

            await fs.writeFile(POST_FILE_PATH, JSON.stringify(posts, null, 2));
        }

        return {
            post: postIndex ? createPostDto(posts[postIndex]) : null,
            status,
            message,
        };
    },

    deletePost: async (
        userId: string,
        postId: string
    ): Promise<DeletedPostResult> => {
        const data = await fs.readFile(POST_FILE_PATH, 'utf-8');
        const posts = JSON.parse(data);

        const { postIndex, status, message } = findIndex({
            posts,
            postId,
            userId,
        });

        if (postIndex) {
            const filteredPosts: Post[] = posts.filter(
                (post: Post) => post.id !== posts[postIndex].id
            );
            await fs.writeFile(
                POST_FILE_PATH,
                JSON.stringify(filteredPosts, null, 2)
            );
        }

        return { fulfilled: !!postIndex, status, message };
    },
};

export default postService;

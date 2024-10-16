import { Request, Response, NextFunction } from 'express';
import postService from '../services/post-service';
import { RESPONSE_STATUS } from '../constants';
import { PostDTO } from '../types/entities/post';

const postController = {
    createPost: async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            const { title, description } = req.body;
            const userId: string = req.user!.id;

            const post: PostDTO = await postService.createPost(
                userId,
                title,
                description
            );
            res.status(RESPONSE_STATUS.CREATED).json(post);
        } catch (error) {
            next(error);
        }
    },
    getAuthenticatedUserPosts: async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            const userId = req.user!.id;
            const posts: PostDTO[] = await postService.getUserPosts(userId);

            if (posts.length === 0) {
                res.status(RESPONSE_STATUS.OK).json([]);
                return;
            }

            res.status(RESPONSE_STATUS.OK).json(posts);
        } catch (error) {
            next(error);
        }
    },
    getUserPosts: async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            const userId: string = req.params.userId;
            const posts: PostDTO[] = await postService.getUserPosts(userId);
            if (posts.length === 0) {
                res.status(RESPONSE_STATUS.OK).json([]);
                return;
            }

            res.status(RESPONSE_STATUS.OK).json(posts);
        } catch (error) {
            next(error);
        }
    },
    getPostById: async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            const { postId } = req.params;
            const post: PostDTO | null = await postService.getPostById(postId);

            if (!post) {
                res.status(RESPONSE_STATUS.NOT_FOUND).json({
                    message: 'Post not found',
                });
                return;
            }
            res.status(RESPONSE_STATUS.OK).json(post);
        } catch (error) {
            next(error);
        }
    },
    updatePost: async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            const { title, description } = req.body;
            const userId: string = req.user!.id;
            const { postId } = req.params;

            const { post, status, message } = await postService.updatePost(
                userId,
                postId,
                title,
                description
            );

            //if error
            if (!post) {
                res.status(status).json({ message });
                return;
            }
            res.status(status).json(post);
        } catch (error) {
            next(error);
        }
    },
    deletePost: async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            const userId: string = req.user!.id;
            const { postId } = req.params;

            const { fulfilled, status, message } = await postService.deletePost(
                userId,
                postId
            );

            //if error
            if (!fulfilled) {
                res.status(status).json({ message });
                return;
            }
            res.status(status).json('Successfully deleted');
        } catch (error) {
            next(error);
        }
    },
};

export default postController;

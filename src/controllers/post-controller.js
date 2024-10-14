const postService = require('../services/post-service');
const { RESPONSE_STATUS } = require('../constants');

const postController = {
    createPost: async (req, res, next) => {
        try {
            const { title, description } = req.body;
            const userId = req.user.id;

            const post = await postService.createPost(
                userId,
                title,
                description
            );
            res.status(RESPONSE_STATUS.CREATED).json(post);
        } catch (error) {
            next(error);
        }
    },
    getAuthenticatedUserPosts: async (req, res, next) => {
        try {
            const userId = req.user.id;
            const posts = await postService.getUserPosts(userId);

            if (posts.length === 0) {
                return res.status(RESPONSE_STATUS.OK).json([]);
            }

            res.status(RESPONSE_STATUS.OK).json(posts);
        } catch (error) {
            next(error);
        }
    },
    getUserPosts: async (req, res, next) => {
        try {
            const userId = req.params.userId;
            const posts = await postService.getUserPosts(userId);
            if (posts.length === 0) {
                return res.status(RESPONSE_STATUS.OK).json([]);
            }

            res.status(RESPONSE_STATUS.OK).json(posts);
        } catch (error) {
            next(error);
        }
    },
    getPostById: async (req, res, next) => {
        try {
            const { postId } = req.params;
            const post = await postService.getPostById(postId);

            if (!post) {
                return res
                    .status(RESPONSE_STATUS.NOT_FOUND)
                    .json({ message: 'Post not found' });
            }
            return res.status(RESPONSE_STATUS.OK).json(post);
        } catch (error) {
            next(error);
        }
    },
    updatePost: async (req, res, next) => {
        try {
            const { title, description } = req.body;
            const userId = req.user.id;
            const { postId } = req.params;

            const { post, status, message } = await postService.updatePost(
                userId,
                postId,
                title,
                description
            );

            // if error
            if (!post) {
                return res.status(status).json({ message });
            }
            res.status(status).json(post);
        } catch (error) {
            next(error);
        }
    },

    deletePost: async (req, res, next) => {
        try {
            const userId = req.user.id;
            const { postId } = req.params;

            const { fulfilled, status, message } = await postService.deletePost(
                userId,
                postId
            );
            // if error
            if (!fulfilled) {
                return res.status(status).json({ message });
            }
            res.status(status).json('Successfully deleted');
        } catch (error) {
            next(error);
        }
    },
};

module.exports = postController;

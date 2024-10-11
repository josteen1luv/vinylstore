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

    getUserPosts: async (req, res, next) => {
        try {
            // ID is taken from request params, else uses authenticated user's ID
            const { id } = req.params;
            const userId = id || req.user.id;

            const posts = await postService.getUserPosts(userId);

            if (posts.length === 0) {
                return res
                    .status(RESPONSE_STATUS.NOT_FOUND)
                    .json({ message: 'No posts found for this user' });
            }

            res.status(RESPONSE_STATUS.OK).json(posts);
        } catch (error) {
            next(error);
        }
    },

    updatePost: async (req, res, next) => {
        try {
            const { title, description } = req.body;
            const userId = req.user.id;
            const { postId } = req.params;

            const updatedPost = await postService.updatePost(
                userId,
                postId,
                title,
                description
            );
            if (updatedPost === RESPONSE_STATUS.NOT_FOUND)
                return res
                    .status(RESPONSE_STATUS.NOT_FOUND)
                    .json({ message: 'Post not found' });

            if (updatedPost === RESPONSE_STATUS.UNAUTHORIZED)
                return res.status(RESPONSE_STATUS.UNAUTHORIZED).json({
                    message: 'Not authorized to update this post',
                });

            res.status(RESPONSE_STATUS.OK).json(updatedPost);
        } catch (error) {
            next(error);
        }
    },

    deletePost: async (req, res, next) => {
        try {
            const userId = req.user.id;
            const { postId } = req.params;

            const deletedPost = await postService.deletePost(userId, postId);
            if (deletedPost === RESPONSE_STATUS.NOT_FOUND)
                return res
                    .status(RESPONSE_STATUS.NOT_FOUND)
                    .json({ message: 'Post not found' });

            if (deletedPost === RESPONSE_STATUS.UNAUTHORIZED)
                return res.status(RESPONSE_STATUS.UNAUTHORIZED).json({
                    message: 'Not authorized to delete this post',
                });

            res.status(RESPONSE_STATUS.OK).json(deletedPost);
        } catch (error) {
            next(error);
        }
    },
};

module.exports = postController;

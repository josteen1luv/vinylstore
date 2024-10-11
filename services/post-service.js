const fs = require('fs').promises;
const uuid = require('uuid');

const createPostDto = require('../dtos/post-dto');
const { POST_FILE_PATH, RESPONSE_STATUS } = require('../constants');

const findIndex = ({ posts, postId, userId }) => {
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
    createPost: async (userId, title, description) => {
        const data = await fs.readFile(POST_FILE_PATH, 'utf-8');
        const posts = JSON.parse(data);

        const newPost = {
            id: uuid.v4(),
            title,
            description,
            createdAt: new Date().toISOString(),
            authorId: userId,
        };

        posts.push(newPost);
        await fs.writeFile(POST_FILE_PATH, JSON.stringify(posts, null, 2));

        return createPostDto(newPost);
    },
    getUserPosts: async (userId) => {
        const data = await fs.readFile(POST_FILE_PATH, 'utf-8');
        const posts = JSON.parse(data);
        const filteredPosts = posts.filter((post) => post.authorId === userId);
        return filteredPosts.map(createPostDto);
    },
    getPostById: async (postId) => {
        const data = await fs.readFile(POST_FILE_PATH, 'utf-8');
        const posts = JSON.parse(data);
        const post = posts.find((post) => post.id === postId);

        if (!post) {
            return null;
        }
        return createPostDto(post);
    },
    updatePost: async (userId, postId, title, description) => {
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

    deletePost: async (userId, postId) => {
        const data = await fs.readFile(POST_FILE_PATH, 'utf-8');
        const posts = JSON.parse(data);

        const { postIndex, status, message } = findIndex({
            posts,
            postId,
            userId,
        });

        if (postIndex) {
            const filteredPosts = posts.filter(
                (post) => post.id !== posts[postIndex].id
            );
            await fs.writeFile(
                POST_FILE_PATH,
                JSON.stringify(filteredPosts, null, 2)
            );
        }

        return { fulfilled: !!postIndex, status, message };
    },
};

module.exports = postService;

const fs = require('fs').promises;
const uuid = require('uuid');
const { POST_FILE_PATH, RESPONSE_STATUS } = require('../constants');

const findIndex = ({ posts, postId, userId }) => {
    const postIndex = posts.findIndex((post) => post.id === postId);
    if (postIndex === -1) return RESPONSE_STATUS.NOT_FOUND;
    const isOwner = posts[postIndex].authorId === userId;
    if (!isOwner) return RESPONSE_STATUS.UNAUTHORIZED;
    return postIndex;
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

        return newPost;
    },
    getUserPosts: async (userId) => {
        const data = await fs.readFile(POST_FILE_PATH, 'utf-8');
        const posts = JSON.parse(data);
        return posts.filter((post) => post.authorId === userId);
    },
    updatePost: async (userId, postId, title, description) => {
        const data = await fs.readFile(POST_FILE_PATH, 'utf-8');
        const posts = JSON.parse(data);

        const postIndex = findIndex({ posts, postId, userId });

        posts[postIndex].title = title;
        posts[postIndex].description = description;

        await fs.writeFile(POST_FILE_PATH, JSON.stringify(posts, null, 2));
        return posts[postIndex];
    },

    deletePost: async (userId, postId) => {
        const data = await fs.readFile(POST_FILE_PATH, 'utf-8');
        const posts = JSON.parse(data);

        const postIndex = findIndex({ posts, postId, userId });

        const filteredPosts = posts.filter(
            (post) => post.id !== posts[postIndex].postId
        );
        await fs.writeFile(
            POST_FILE_PATH,
            JSON.stringify(filteredPosts, null, 2)
        );

        return posts[postIndex];
    },
};

module.exports = postService;

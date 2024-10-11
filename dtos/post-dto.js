const createPostDto = (post) => {
    return {
        title: post.title,
        description: post.description,
        createdAt: post.createdAt,
        authorId: post.authorId,
    };
};
module.exports = createPostDto;

import { Post, PostDTO } from '../types/entities/post';

const createPostDto = (post: Post): PostDTO => {
    return {
        id: post.id,
        title: post.title,
        description: post.description,
        createdAt: post.createdAt,
        authorId: post.authorId,
    };
};

export default createPostDto;

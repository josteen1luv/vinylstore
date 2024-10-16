import { Router } from 'express';
import postController from '../controllers/post-controller';
import authMiddleware from '../middlewares/auth-middleware';

const router = Router();

router.get('/:postId', authMiddleware, postController.getPostById);
router.get(
    '/by-user/me',
    authMiddleware,
    postController.getAuthenticatedUserPosts
);
router.get('/by-user/:userId', authMiddleware, postController.getUserPosts);

router.post('/', authMiddleware, postController.createPost);

router.put('/:postId', authMiddleware, postController.updatePost);

router.delete('/:postId', authMiddleware, postController.deletePost);

export default router;

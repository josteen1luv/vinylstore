const PostRouter = require('express').Router;
const postController = require('../controllers/post-controller');
const authMiddleware = require('../middlewares/auth-middleware');

const router = new PostRouter();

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

module.exports = router;

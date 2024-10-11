const PostRouter = require('express').Router;
const postController = require('../controllers/post-controller');
const authMiddleware = require('../middlewares/auth-middleware');

const router = new PostRouter();

router.post('/posts', authMiddleware, postController.createPost);
router.get('/posts/:userId?', authMiddleware, postController.getUserPosts);
router.put('/posts/:postId', authMiddleware, postController.updatePost);
router.delete('/posts/:postId', authMiddleware, postController.deletePost);

module.exports = router;

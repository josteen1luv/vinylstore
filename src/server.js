const express = require('express');

const errorMiddleware = require('./middlewares/error-middleware');
const logRequest = require('./middlewares/logger-middleware');

require('./listeners/profile-updated-listener');

const logger = require('./logger');
const userRouter = require('./routers/user-router');
const postRouter = require('./routers/post-router');
const healthRouter = require('./routers/health-router');

const { PORT } = require('./constants');

const app = express();

//middlewares
app.use(express.json());
app.use(logRequest);

//routers
app.use('/user', userRouter);
app.use('/posts', postRouter);
app.use('/health', healthRouter);

// errorMiddleware has to be last
app.use(errorMiddleware);

const startServer = () => {
    try {
        app.listen(PORT, () => logger.info(`Server running on port ${PORT}`));
    } catch (e) {
        console.log(e);
    }
};

module.exports = startServer;

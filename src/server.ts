import express from 'express';
import errorMiddleware from './middlewares/error-middleware';
import logRequest from './middlewares/logger-middleware';

import './listeners/profile-updated-listener';

import logger from './logger';
import userRouter from './routers/user-router';
import postRouter from './routers/post-router';
import healthRouter from './routers/health-router';

import { PORT } from './constants';

const app = express();

//middlewares
app.use(express.json());
app.use(logRequest);

//routers
app.use('/user', userRouter);
app.use('/posts', postRouter);
app.use('/health', healthRouter);

//errorMiddleware has to be last
app.use(errorMiddleware);

const startServer = (): void => {
    try {
        app.listen(PORT, () => logger.info(`Server running on port ${PORT}`));
    } catch (e) {
        logger.error(`Error starting server: ${e}`);
    }
};

export default startServer;

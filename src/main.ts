import dotenv from 'dotenv';
dotenv.config();

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { PORT } from './constants';
import ensureDataExists from './ensure-data-exists';
import { ValidationPipe } from '@nestjs/common';
import { initSwagger } from './swagger';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    app.useGlobalPipes(
        new ValidationPipe({
            transform: true,
            whitelist: true,
            forbidNonWhitelisted: true,
        })
    );

    initSwagger(app);
    await app.listen(PORT);
}
ensureDataExists();
bootstrap();

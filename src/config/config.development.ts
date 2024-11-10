import { Dialect } from 'sequelize/types';
import * as process from 'node:process';

export const config = () => ({
    base: {
        port: process.env.PORT,
    },
    database: {
        dialect: 'mysql' as Dialect,
        host: process.env.DATABASE_HOST,
        port: +process.env.DATABASE_PORT,
        username: process.env.DATABASE_USER,
        password: process.env.DATABASE_PASSWORD,
        database: process.env.DATABASE_NAME,
        logging: false,
        synchronize: true,
        autoLoadModels: true,
    },
    smtp: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
    google: {
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackUrl: process.env.GOOGLE_CALLBACK_URL,
    },
    jwt: {
        secret: process.env.JWT_SECRET_KEY,
    },
    stripe: {
        secret: process.env.STRIPE_SECRET_KEY,
    },
});

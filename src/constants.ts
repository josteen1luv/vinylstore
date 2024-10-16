import path from 'path';

export const RESPONSE_STATUS = {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    NOT_FOUND: 404,
    INTERNAL_SERVER_ERROR: 500,
} as const;

export const DEFAULT_PORT = 3000;
export const PORT: number = Number(process.env.PORT) || DEFAULT_PORT;

export const USER_FILE_PATH = path.join(__dirname, './data/users.json');
export const POST_FILE_PATH = path.join(__dirname, './data/posts.json');
export const USER_BACKUP_FILE_PATH = path.join(
    __dirname,
    './data-backup/users-backup.json'
);

export const BCRYPT_SALT: number = 5;

import path from 'path';

export const DEFAULT_PORT = 3000;
export const PORT: number = Number(process.env.PORT) || DEFAULT_PORT;

export const USERS_FILE_PATH = path.join(__dirname, './data/users.json');
export const POSTS_FILE_PATH = path.join(__dirname, './data/posts.json');
export const LIKES_FILE_PATH = path.join(__dirname, './data/likes.json');
export const DATA_FOLDER_PATH = path.resolve(__dirname, 'data');
export const USERS_BACKUP_FILE_PATH = path.join(
    __dirname,
    './data-backup/users-backup.json'
);

export const TITLE_MIN_LENGTH = 3;
export const DESCRIPTION_MIN_LENGTH = 10;
export const PASSWORD_MIN_LENGTH = 6;
export const FIRSTNAME_MIN_LENGTH = 2;
export const LASTNAME_MIN_LENGTH = 2;

export const BCRYPT_SALT: number = 5;

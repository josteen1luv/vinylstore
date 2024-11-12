import path from 'path';
import config from './config';

export const DEFAULT_PORT = 3005;
export const PORT: number = Number(config().base.port) || DEFAULT_PORT;

export const DATA_BACKUP_FILE_PATH = path.join(
    __dirname,
    '../data-backup/data-backup.json'
);

export const DESCRIPTION_MIN_LENGTH = 10;
export const PASSWORD_MIN_LENGTH = 6;
export const FIRSTNAME_MIN_LENGTH = 2;
export const LASTNAME_MIN_LENGTH = 2;
export const VINYL_NAME_MIN_LENGTH = 3;
export const TO_CENTS = 100;
export const BCRYPT_SALT = 5;
export const EMAIL = 'example@example.com';

export const DAYS_IN_MONTH = (year: number) => [
    31,
    year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
];

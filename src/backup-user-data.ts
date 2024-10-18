import fs from 'fs';
import path from 'path';

import logger from './logger';
import { USERS_BACKUP_FILE_PATH, USERS_FILE_PATH } from './constants';

const ensureBackupDirectoryExists = (backupFilePath: string): void => {
    const backupDir = path.dirname(backupFilePath);
    if (!fs.existsSync(backupDir)) {
        fs.mkdirSync(backupDir, { recursive: true });
        logger.info(`Backup directory created: ${backupDir}`);
    }
};

const backupUserData = (): void => {
    ensureBackupDirectoryExists(USERS_BACKUP_FILE_PATH);

    const readStream = fs.createReadStream(USERS_FILE_PATH);
    const writeStream = fs.createWriteStream(USERS_BACKUP_FILE_PATH);

    readStream.pipe(writeStream);

    readStream.on('error', (err) => {
        logger.error(`Error reading user data: ${err.message}`);
    });

    writeStream.on('finish', () => {
        logger.info('User data backup completed successfully.');
    });

    writeStream.on('error', (err) => {
        logger.error(`Error writing backup data: ${err.message}`);
    });
};

backupUserData();

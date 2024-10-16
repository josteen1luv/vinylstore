import fs from 'fs';
import path from 'path';

import logger from './logger';
import { USER_BACKUP_FILE_PATH, USER_FILE_PATH } from './constants';

const ensureBackupDirectoryExists = (backupFilePath: string): void => {
    const backupDir = path.dirname(backupFilePath);
    if (!fs.existsSync(backupDir)) {
        fs.mkdirSync(backupDir, { recursive: true });
        logger.info(`Backup directory created: ${backupDir}`);
    }
};

const backupUserData = (): void => {
    ensureBackupDirectoryExists(USER_BACKUP_FILE_PATH);

    const readStream = fs.createReadStream(USER_FILE_PATH);
    const writeStream = fs.createWriteStream(USER_BACKUP_FILE_PATH);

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

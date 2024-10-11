const fs = require('fs');
const path = require('path');

const logger = require('./logger');
const { USER_BACKUP_FILE_PATH, USER_FILE_PATH } = require('./constants');

const ensureBackupDirectoryExists = (backupFilePath) => {
    const backupDir = path.dirname(backupFilePath);
    if (!fs.existsSync(backupDir)) {
        fs.mkdirSync(backupDir, { recursive: true });
        console.log(`Backup directory created: ${backupDir}`);
    }
};

const backupUserData = () => {
    ensureBackupDirectoryExists(USER_BACKUP_FILE_PATH);

    const readStream = fs.createReadStream(USER_FILE_PATH);
    const writeStream = fs.createWriteStream(USER_BACKUP_FILE_PATH);

    readStream.pipe(writeStream);

    readStream.on('error', (err) => {
        logger.error('Error reading user data:', err.message);
    });

    writeStream.on('finish', () => {
        logger.info('User data backup completed successfully.');
    });

    writeStream.on('error', (err) => {
        logger.error('Error writing backup data:', err.message);
    });
};

backupUserData();

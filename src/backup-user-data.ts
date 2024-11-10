import dotenv from 'dotenv';
dotenv.config();

import fs from 'fs/promises';
import path from 'path';
import { Sequelize } from 'sequelize';
import logger from './logger';
import { DATA_BACKUP_FILE_PATH } from './constants';
import config from './config';

const ensureBackupDirectoryExists = async (
    backupFilePath: string
): Promise<void> => {
    const backupDir = path.dirname(backupFilePath);
    try {
        await fs.access(backupDir);
    } catch {
        await fs.mkdir(backupDir, { recursive: true });
        logger.info(`Backup directory created: ${backupDir}`);
    }
};

const fetchDataFromTable = async (
    sequelize: Sequelize,
    tableName: string
): Promise<any[]> => {
    const [results] = await sequelize.query(`SELECT * FROM ${tableName}`);
    return results;
};

const backupDatabaseData = async (): Promise<void> => {
    await ensureBackupDirectoryExists(DATA_BACKUP_FILE_PATH);
    const sequelize = new Sequelize(config().database);
    const tables = ['users', 'posts', 'likes'];
    const backupData: Record<string, any[]> = {};

    try {
        for (const table of tables) {
            backupData[table] = await fetchDataFromTable(sequelize, table);
        }
        await fs.writeFile(
            DATA_BACKUP_FILE_PATH,
            JSON.stringify(backupData, null, 2)
        );
        logger.info('Database backup completed successfully');
    } catch (err) {
        logger.error('Error backing up database data:', err);
    } finally {
        await sequelize.close();
    }
};

backupDatabaseData();

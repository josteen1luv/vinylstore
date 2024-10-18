import fs from 'fs/promises';

import {
    DATA_FOLDER_PATH,
    LIKES_FILE_PATH,
    POSTS_FILE_PATH,
    USERS_FILE_PATH,
} from './constants';

async function ensureDataFolderExists(): Promise<void> {
    try {
        await fs.mkdir(DATA_FOLDER_PATH, { recursive: true });
        console.log('Data folder created or already exists:', DATA_FOLDER_PATH);

        try {
            await fs.access(USERS_FILE_PATH);
            console.log('users.json already exists:', USERS_FILE_PATH);
        } catch {
            await fs.writeFile(USERS_FILE_PATH, JSON.stringify([]));
            console.log('Created users.json:', USERS_FILE_PATH);
        }

        try {
            await fs.access(POSTS_FILE_PATH);
            console.log('posts.json already exists:', POSTS_FILE_PATH);
        } catch {
            await fs.writeFile(POSTS_FILE_PATH, JSON.stringify([]));
            console.log('Created posts.json:', POSTS_FILE_PATH);
        }
        try {
            await fs.access(LIKES_FILE_PATH);
            console.log('likes.json already exists:', LIKES_FILE_PATH);
        } catch {
            await fs.writeFile(LIKES_FILE_PATH, JSON.stringify([]));
            console.log('Created likes.json:', LIKES_FILE_PATH);
        }
    } catch (error) {
        console.error('Error ensuring data folder exists:', error);
    }
}

export default ensureDataFolderExists;

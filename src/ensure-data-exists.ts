import fs from 'fs';
import path from 'path';

function ensureDataFolderExists(): void {
    const dataFolderPath = path.resolve(__dirname, 'data');
    if (!fs.existsSync(dataFolderPath)) {
        fs.mkdirSync(dataFolderPath, { recursive: true });
        console.log('Data folder created:', dataFolderPath);
    } else {
        console.log('Data folder already exists:', dataFolderPath);
    }
}

export default ensureDataFolderExists;

const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const RESPONSE_STATUS = {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    NOT_FOUND: 404,
    INTERNAL_SERVER_ERROR: 500,
};

const DEFAULT_PORT = 3000;
const PORT = process.env.PORT || DEFAULT_PORT;

const USER_FILE_PATH = path.join(__dirname, './data/users.json');
const POST_FILE_PATH = path.join(__dirname, './data/posts.json');
const USER_BACKUP_FILE_PATH = path.join(
    __dirname,
    './data-backup/users-backup.json'
);

module.exports = {
    RESPONSE_STATUS,
    PORT,
    USER_FILE_PATH,
    POST_FILE_PATH,
    USER_BACKUP_FILE_PATH,
};

import dotenv from 'dotenv';
dotenv.config();

import startServer from './server';
import ensureDataFolderExists from './ensure-data-exists';

ensureDataFolderExists();
startServer();

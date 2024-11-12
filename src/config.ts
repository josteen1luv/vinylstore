import { config as configDev } from './config/config.development';
import { config as configProd } from './config/config.production';
import dotenv from 'dotenv';
dotenv.config();

export default process.env.NODE_ENV === 'production' ? configProd : configDev;

const dotenv = require('dotenv');
const server = require('./server');
const logger = require('./logger');

dotenv.config();

const DEFAULT_PORT = 3000;
const PORT = process.env.PORT || DEFAULT_PORT;

server.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
});
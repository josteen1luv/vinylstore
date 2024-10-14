const logger = require('../logger');

const logRequest = (req, res, next) => {
    logger.info(`Incoming request: ${req.method} ${req.url}`);
    next();
};

module.exports = logRequest;

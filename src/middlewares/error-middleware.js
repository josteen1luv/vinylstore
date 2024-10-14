const logger = require('../logger');
const { RESPONSE_STATUS } = require('../constants');
const errorMiddleware = (err, req, res) => {
    logger.error(err.message);
    res.status(RESPONSE_STATUS.INTERNAL_SERVER_ERROR).json({
        message: 'Internal Server Error',
    });
};

module.exports = errorMiddleware;

const jwt = require('jsonwebtoken');
const { RESPONSE_STATUS } = require('../constants');
const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res
            .status(RESPONSE_STATUS.UNAUTHORIZED)
            .json({ message: 'Not authorized (no token provided)' });
    }
    const token = authHeader.split(' ')[1];

    jwt.verify(token, process.env.JWT_SECRET_KEY, (err, decoded) => {
        if (err) {
            return res
                .status(RESPONSE_STATUS.UNAUTHORIZED)
                .json({ message: 'Invalid token' });
        }

        req.user = decoded;
        next();
    });
};

module.exports = authMiddleware;

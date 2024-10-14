const { version } = require('../../package.json');
const { RESPONSE_STATUS } = require('../constants');

const HealthController = {
    health: async (req, res, next) => {
        try {
            const headers = {
                'Content-Type': 'application/json',
                'X-Powered-By': 'Node.js',
                'Cache-Control': 'no-cache, no-store, must-revalidate',
                Connection: 'keep-alive',
                Date: new Date().toUTCString(),
            };

            res.writeHead(RESPONSE_STATUS.OK, headers);
            res.end(JSON.stringify({ version }));
        } catch (e) {
            next(e);
        }
    },
};

module.exports = HealthController;

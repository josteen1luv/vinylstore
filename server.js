const http = require('http');
const { version } = require('./package.json');
const logger = require('./logger');

const RESPONSE_STATUS = { OK: 200, NOT_FOUND: 404 };

const server = http.createServer((req, res) => {
    if (req.url === '/health' && req.method === 'GET') {
        logger.info(`Incoming request: ${req.method} ${req.url}`);

        const headers = {
            'Content-Type': 'application/json',
            'X-Powered-By': 'Node.js',
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            Connection: 'keep-alive',
            Date: new Date().toUTCString(),
        };

        res.writeHead(RESPONSE_STATUS.OK, headers);
        res.end(JSON.stringify({ version }));
    } else {
        logger.error(
            `${RESPONSE_STATUS.NOT_FOUND} - Not Found: ${req.method} ${req.url}`
        );
        res.writeHead(RESPONSE_STATUS.NOT_FOUND, {
            'Content-Type': 'text/plain',
        });
        res.end(`${RESPONSE_STATUS.NOT_FOUND} - Not Found`);
    }
});

module.exports = server;
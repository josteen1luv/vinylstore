const http = require('http');
const winston = require('winston');
const dotenv = require('dotenv');
const { version } = require('./package.json');

dotenv.config();

const logger = winston.createLogger({
    level: 'info',
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.printf(({ timestamp, level, message }) => {
            return `${timestamp} [${level.toUpperCase()}] ${message}`;
        })
    ),
    transports: [
        new winston.transports.Console(),
        new winston.transports.File({ filename: 'app.log' }),
    ],
});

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

        res.writeHead(200, headers);
        res.end(JSON.stringify({ version }));
    } else {
        logger.error(`404 - Not Found: ${req.method} ${req.url}`);
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 - Not Found');
    }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
});

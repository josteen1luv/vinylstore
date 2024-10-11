const userService = require('../services/user-service');
const userEvents = require('../events/user-events');
const { version } = require('../package.json');
const { RESPONSE_STATUS } = require('../constants');

const userController = {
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
    register: async (req, res, next) => {
        try {
            const { firstName, lastName, email, password } = req.body;

            if (!firstName || !lastName || !email || !password) {
                return res
                    .status(RESPONSE_STATUS.BAD_REQUEST)
                    .json({ message: 'All fields are required.' });
            }
            const userData = await userService.registerUser(
                firstName,
                lastName,
                email,
                password
            );
            if (userData) {
                return res.status(RESPONSE_STATUS.CREATED).json(userData);
            } else {
                return res
                    .status(RESPONSE_STATUS.BAD_REQUEST)
                    .json({ message: 'User already exists.' });
            }
        } catch (e) {
            res.status(RESPONSE_STATUS.INTERNAL_SERVER_ERROR).json({
                message: 'Internal server error.',
            });
            next(e);
        }
    },
    login: async (req, res, next) => {
        try {
            const { email, password } = req.body;
            const result = await userService.loginUser(email, password);

            if (!result)
                return res
                    .status(RESPONSE_STATUS.UNAUTHORIZED)
                    .json({ message: 'Invalid credentials' });

            res.status(RESPONSE_STATUS.OK).json(result);
        } catch (e) {
            next(e);
        }
    },
    getProfile: async (req, res, next) => {
        try {
            const userId = req.user.id;
            const user = await userService.getUserProfile(userId);

            if (!user)
                return res
                    .status(RESPONSE_STATUS.NOT_FOUND)
                    .json({ message: 'User not found' });

            res.status(RESPONSE_STATUS.OK).json(user);
        } catch (error) {
            next(error);
        }
    },

    updateProfile: async (req, res, next) => {
        try {
            const { firstName, lastName } = req.body;
            const userId = req.user.id;
            const updatedUser = await userService.updateUserProfile(
                userId,
                firstName,
                lastName
            );

            if (!updatedUser)
                return res
                    .status(RESPONSE_STATUS.NOT_FOUND)
                    .json({ message: 'User not found' });

            userEvents.emit('profileUpdated', updatedUser);

            res.status(RESPONSE_STATUS.OK).json(updatedUser);
        } catch (error) {
            next(error);
        }
    },
};

module.exports = userController;

const userService = require('../services/user-service');
const userEvents = require('../events/user-events');
const { RESPONSE_STATUS } = require('../constants');

const userController = {
    register: async (req, res, next) => {
        try {
            const { firstName, lastName, email, password } = req.body;

            const { userData, status, message } =
                await userService.registerUser(
                    firstName,
                    lastName,
                    email,
                    password
                );

            // if error
            if (!userData) {
                return res.status(status).json({ message });
            }
            return res.status(status).json(userData);
        } catch (e) {
            next(e);
        }
    },
    login: async (req, res, next) => {
        try {
            const { email, password } = req.body;
            const result = await userService.loginUser(email, password);

            if (!result) {
                return res
                    .status(RESPONSE_STATUS.UNAUTHORIZED)
                    .json({ message: 'Invalid credentials' });
            }
            res.status(RESPONSE_STATUS.OK).json(result);
        } catch (e) {
            next(e);
        }
    },
    getProfile: async (req, res, next) => {
        try {
            const userId = req.user.id;
            const user = await userService.getUserProfile(userId);

            if (!user) {
                return res
                    .status(RESPONSE_STATUS.NOT_FOUND)
                    .json({ message: 'User not found' });
            }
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

            if (!updatedUser) {
                return res
                    .status(RESPONSE_STATUS.NOT_FOUND)
                    .json({ message: 'User not found' });
            }
            userEvents.emit('profileUpdated', updatedUser);

            res.status(RESPONSE_STATUS.OK).json(updatedUser);
        } catch (error) {
            next(error);
        }
    },
};

module.exports = userController;

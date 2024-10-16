import { Request, Response, NextFunction } from 'express';
import userService from '../services/user-service';
import userEvents from '../events/user-events';
import { RESPONSE_STATUS } from '../constants';
import { UserDTO } from '../types/entities/user';

const userController = {
    register: async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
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
                res.status(status).json({ message });
                return;
            }
            res.status(status).json(userData);
        } catch (e) {
            next(e);
        }
    },
    login: async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            const { email, password } = req.body;
            const result = await userService.loginUser(email, password);

            if (!result) {
                res.status(RESPONSE_STATUS.UNAUTHORIZED).json({
                    message: 'Invalid credentials',
                });
                return;
            }
            res.status(RESPONSE_STATUS.OK).json(result);
        } catch (e) {
            next(e);
        }
    },
    getProfile: async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            const userId: string = req.user!.id;
            const user: UserDTO | null =
                await userService.getUserProfile(userId);

            if (!user) {
                res.status(RESPONSE_STATUS.NOT_FOUND).json({
                    message: 'User not found',
                });
                return;
            }
            res.status(RESPONSE_STATUS.OK).json(user);
        } catch (error) {
            next(error);
        }
    },

    updateProfile: async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            const { firstName, lastName } = req.body;
            const userId: string = req.user!.id;
            const updatedUser: UserDTO | null =
                await userService.updateUserProfile(
                    userId,
                    firstName,
                    lastName
                );

            if (!updatedUser) {
                res.status(RESPONSE_STATUS.NOT_FOUND).json({
                    message: 'User not found',
                });
                return;
            }
            userEvents.emit('profileUpdated', updatedUser);

            res.status(RESPONSE_STATUS.OK).json(updatedUser);
        } catch (error) {
            next(error);
        }
    },
};

export default userController;

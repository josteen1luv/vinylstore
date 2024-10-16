import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import fs from 'fs/promises';
import { v4 } from 'uuid';
import { USER_FILE_PATH, BCRYPT_SALT, RESPONSE_STATUS } from '../constants';
import createUserDto from '../dtos/user-dto';
import { User, UserDTO } from '../types/entities/user';
import { ResponseStatus } from '../types/response-status';

type RegisterUserResult = {
    userData: UserDTO | null;
    status: ResponseStatus;
    message: string | null;
};
type LoginUserResult = {
    token: string;
    user: UserDTO;
};

const userService = {
    registerUser: async (
        firstName: string,
        lastName: string,
        email: string,
        password: string
    ): Promise<RegisterUserResult> => {
        if (!firstName || !lastName || !email || !password) {
            return {
                userData: null,
                status: RESPONSE_STATUS.BAD_REQUEST,
                message: 'All fields are required.',
            };
        }
        const data: string = await fs.readFile(USER_FILE_PATH, 'utf-8');
        const users: User[] = JSON.parse(data);

        if (users.find((user: User) => user.email === email)) {
            return {
                userData: null,
                status: RESPONSE_STATUS.BAD_REQUEST,
                message: 'User already exists.',
            };
        }

        const hashedPassword: string = await bcrypt.hash(password, BCRYPT_SALT);
        const newUser = {
            id: v4(),
            firstName,
            lastName,
            email,
            password: hashedPassword,
        };

        users.push(newUser);

        await fs.writeFile(USER_FILE_PATH, JSON.stringify(users, null, 2));
        return {
            userData: createUserDto(newUser),
            status: RESPONSE_STATUS.CREATED,
            message: null,
        };
    },
    loginUser: async (
        email: string,
        password: string
    ): Promise<LoginUserResult | null> => {
        const data: string = await fs.readFile(USER_FILE_PATH, 'utf-8');
        const users: User[] = JSON.parse(data);
        const user: User | undefined = users.find(
            (user) => user.email === email
        );

        if (!user) {
            return null;
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return null;
        }

        const secretKey: string | undefined = process.env.JWT_SECRET_KEY;
        if (!secretKey) {
            throw new Error('JWT_SECRET_KEY is not defined');
        }
        const userDto: UserDTO = createUserDto(user);
        const token: string = jwt.sign(
            { id: user.id, email: user.email },
            secretKey,
            { expiresIn: '1h' }
        );
        return {
            token,
            user: userDto,
        };
    },
    getUserProfile: async (userId: string): Promise<UserDTO | null> => {
        const data: string = await fs.readFile(USER_FILE_PATH, 'utf-8');
        const users: User[] = JSON.parse(data);
        const user: User | undefined = users.find(
            (user: User) => user.id === userId
        );
        return user ? createUserDto(user) : null;
    },
    updateUserProfile: async (
        userId: string,
        firstName: string,
        lastName: string
    ): Promise<UserDTO | null> => {
        const data: string = await fs.readFile(USER_FILE_PATH, 'utf-8');
        const users: User[] = JSON.parse(data);

        const userIndex: number = users.findIndex(
            (user: User) => user.id === userId
        );
        if (userIndex === -1) {
            return null;
        }

        users[userIndex].firstName = firstName;
        users[userIndex].lastName = lastName;

        await fs.writeFile(USER_FILE_PATH, JSON.stringify(users, null, 2));
        return createUserDto(users[userIndex]);
    },
};

export default userService;

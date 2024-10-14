const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const fs = require('fs').promises;
const uuid = require('uuid');

const {
    USER_FILE_PATH,
    BCRYPT_SALT,
    RESPONSE_STATUS,
} = require('../constants');
const createUserDto = require('../dtos/user-dto');

const userService = {
    registerUser: async (firstName, lastName, email, password) => {
        if (!firstName || !lastName || !email || !password) {
            return {
                userData: null,
                status: RESPONSE_STATUS.BAD_REQUEST,
                message: 'All fields are required.',
            };
        }
        const data = await fs.readFile(USER_FILE_PATH, 'utf-8');
        const users = JSON.parse(data);

        if (users.find((u) => u.email === email)) {
            return {
                userData: null,
                status: RESPONSE_STATUS.BAD_REQUEST,
                message: 'User already exists.',
            };
        }

        const hashedPassword = await bcrypt.hash(password, BCRYPT_SALT);
        const newUser = {
            id: uuid.v4(),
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
    loginUser: async (email, password) => {
        const data = await fs.readFile(USER_FILE_PATH, 'utf-8');
        const users = JSON.parse(data);
        const user = users.find((u) => u.email === email);

        if (!user) {
            return null;
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return null;
        }

        const userDto = createUserDto(user);
        const token = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET_KEY,
            { expiresIn: '1h' }
        );
        return {
            token,
            user: userDto,
        };
    },
    getUserProfile: async (userId) => {
        const data = await fs.readFile(USER_FILE_PATH, 'utf-8');
        const users = JSON.parse(data);
        const user = users.find((u) => u.id === userId);
        return user ? createUserDto(user) : null;
    },
    updateUserProfile: async (userId, firstName, lastName) => {
        const data = await fs.readFile(USER_FILE_PATH, 'utf-8');
        const users = JSON.parse(data);

        const userIndex = users.findIndex((u) => u.id === userId);
        if (userIndex === -1) {
            return null;
        }

        users[userIndex].firstName = firstName;
        users[userIndex].lastName = lastName;

        await fs.writeFile(USER_FILE_PATH, JSON.stringify(users, null, 2));
        return createUserDto(users[userIndex]);
    },
};

module.exports = userService;

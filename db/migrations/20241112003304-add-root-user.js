'use strict';
const dotenv = require('dotenv');
dotenv.config();

const bcrypt = require('bcrypt');
const uuidv4 = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        const hashedPassword = await bcrypt.hash(process.env.ROOT_USER_PASS, 5);

        await queryInterface.bulkInsert('Users', [
            {
                id: uuidv4.v4(),
                email: 'root@root.com',
                password: hashedPassword,
                firstName: 'Root',
                lastName: 'User',
                role: 'admin',
                birthdate: '2000-01-31',
                avatarUrl: '',
                createdAt: new Date(),
                updatedAt: new Date(),
            },
        ]);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete(
            'Users',
            { email: 'root@root.com' },
            {}
        );
    },
};

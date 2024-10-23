const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcrypt');

const FILE_PATH = path.resolve(__dirname, 'migration_ids.json');

module.exports = {
    up: async (queryInterface) => {
        return queryInterface.sequelize.transaction(async (transaction) => {
            const migrationData = {
                userIds: [],
                postIds: [],
                likeIds: [],
            };

            const users = [];
            for (let i = 1; i <= 10; i++) {
                const userId = uuidv4();
                users.push({
                    id: userId,
                    email: `user${i}@example.com`,
                    password: await bcrypt.hash(`password${i}`, 5),
                    firstName: `First${i}`,
                    lastName: `Last${i}`,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                });
                migrationData.userIds.push(userId);
            }
            await queryInterface.bulkInsert('Users', users, { transaction });

            const posts = [];
            for (let i = 1; i <= 10; i++) {
                const postId = uuidv4();
                posts.push({
                    id: postId,
                    authorId: migrationData.userIds[i % 10],
                    title: `Post Title ${i}`,
                    description: `This is the description for post ${i}.`,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                });
                migrationData.postIds.push(postId);
            }
            await queryInterface.bulkInsert('Posts', posts, { transaction });

            const likes = [];
            for (let i = 1; i <= 10; i++) {
                likes.push({
                    id: uuidv4(),
                    postId: migrationData.postIds[i % 10],
                    userId: migrationData.userIds[i % 10],
                    createdAt: new Date(),
                });
                migrationData.likeIds.push(likes[i - 1].id);
            }
            await queryInterface.bulkInsert('Likes', likes, { transaction });

            await fs.writeFile(
                FILE_PATH,
                JSON.stringify(migrationData, null, 2)
            );
        });
    },

    down: async (queryInterface) => {
        return queryInterface.sequelize.transaction(async (transaction) => {
            let migrationData;
            try {
                const data = await fs.readFile(FILE_PATH);
                migrationData = JSON.parse(data);
            } catch (err) {
                console.error('Could not read migration data:', err);
                return;
            }

            await queryInterface.bulkDelete(
                'Likes',
                {
                    id: migrationData.likeIds,
                },
                { transaction }
            );

            await queryInterface.bulkDelete(
                'Posts',
                {
                    id: migrationData.postIds,
                },
                { transaction }
            );

            await queryInterface.bulkDelete(
                'Users',
                {
                    id: migrationData.userIds,
                },
                { transaction }
            );

            await fs.unlink(FILE_PATH);
        });
    },
};

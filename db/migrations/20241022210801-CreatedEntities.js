const { DataTypes } = require('sequelize');
module.exports = {
    up: (queryInterface) =>
        queryInterface.sequelize.transaction(async (transaction) => {
            await queryInterface.createTable(
                'Users',
                {
                    id: {
                        type: DataTypes.UUID,
                        defaultValue: DataTypes.UUIDV4,
                        primaryKey: true,
                    },
                    email: {
                        type: DataTypes.STRING,
                        allowNull: false,
                        unique: true,
                    },
                    password: {
                        type: DataTypes.STRING,
                        allowNull: false,
                    },
                    firstName: {
                        type: DataTypes.STRING,
                        allowNull: false,
                    },
                    lastName: {
                        type: DataTypes.STRING,
                        allowNull: false,
                    },
                    createdAt: {
                        type: DataTypes.DATE,
                        allowNull: false,
                        defaultValue: DataTypes.NOW,
                    },
                    updatedAt: {
                        type: DataTypes.DATE,
                        allowNull: false,
                        defaultValue: DataTypes.NOW,
                    },
                },
                { transaction }
            );

            await queryInterface.createTable(
                'Posts',
                {
                    id: {
                        type: DataTypes.UUID,
                        defaultValue: DataTypes.UUIDV4,
                        primaryKey: true,
                    },
                    authorId: {
                        type: DataTypes.UUID,
                        allowNull: false,
                        references: {
                            model: 'Users',
                            key: 'id',
                        },
                    },
                    title: {
                        type: DataTypes.STRING,
                        allowNull: false,
                    },
                    description: {
                        type: DataTypes.TEXT,
                        allowNull: false,
                    },
                    createdAt: {
                        type: DataTypes.DATE,
                        allowNull: false,
                        defaultValue: DataTypes.NOW,
                    },
                    updatedAt: {
                        type: DataTypes.DATE,
                        allowNull: false,
                        defaultValue: DataTypes.NOW,
                    },
                },
                { transaction }
            );

            await queryInterface.createTable(
                'Likes',
                {
                    id: {
                        type: DataTypes.UUID,
                        defaultValue: DataTypes.UUIDV4,
                        primaryKey: true,
                    },
                    postId: {
                        type: DataTypes.UUID,
                        allowNull: false,
                        references: {
                            model: 'Posts',
                            key: 'id',
                        },
                    },
                    userId: {
                        type: DataTypes.UUID,
                        allowNull: false,
                        references: {
                            model: 'Users',
                            key: 'id',
                        },
                    },
                    createdAt: {
                        type: DataTypes.DATE,
                        allowNull: false,
                        defaultValue: DataTypes.NOW,
                    },
                },
                { transaction }
            );
        }),

    down: (queryInterface) =>
        queryInterface.sequelize.transaction(async (transaction) => {
            await queryInterface.dropTable('Likes', { transaction });

            await queryInterface.dropTable('Posts', { transaction });

            await queryInterface.dropTable('Users', { transaction });
        }),
};

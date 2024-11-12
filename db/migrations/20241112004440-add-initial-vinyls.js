'use strict';
const dotenv = require('dotenv');
dotenv.config();

const uuidv4 = require('uuid');

const Discogs = require('disconnect').Client;
const discogsClient = new Discogs({
    userToken: process.env.DISCOGS_TOKEN,
}).database();

module.exports = {
    async up(queryInterface, Sequelize) {
        let vinylData = [];
        try {
            const response = await discogsClient.search('', {
                type: 'release',
                genre: 'rock',
                per_page: 50,
            });
            vinylData = response.results.map((item) => ({
                id: uuidv4.v4(),
                authorName: item.artist || 'Unknown Artist',
                name: item.title + '(Discogs)' || 'Unknown Title (Discogs)',
                description: item.style
                    ? item.style.join(', ')
                    : 'No description available',
                price: (Math.random() * 50 + 5).toFixed(2),
                createdAt: new Date(),
                updatedAt: new Date(),
            }));
        } catch (error) {
            console.error('Error fetching vinyl data from Discogs:', error);
        }

        await queryInterface.bulkInsert('Vinyls', vinylData, {});
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete(
            'Vinyls',
            {
                name: {
                    [Sequelize.Op.like]: '%(Discogs)%',
                },
            },
            {}
        );
    },
};

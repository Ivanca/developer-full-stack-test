require('dotenv').config();

module.exports = {
  development: {
    username: process.env.DB_USER || 'rickmorty',
    password: process.env.DB_PASSWORD || 'rickmorty123',
    database: process.env.DB_NAME || 'rickandmortydb',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    dialect: 'postgres',
    seederStorage: 'sequelize',
    seederStorageTableName: 'SequelizeData',
  },
  test: {
    username: process.env.DB_USER || 'rickmorty',
    password: process.env.DB_PASSWORD || 'rickmorty123',
    database: process.env.DB_NAME_TEST || 'rickandmortydb_test',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    dialect: 'postgres',
  },
  production: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    dialect: 'postgres',
  },
};

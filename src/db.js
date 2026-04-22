const { Pool } = require('pg');
require('dotenv').config();

function createPool(override = {}) {
  return new Pool({
    host: override.host || process.env.DB_HOST || 'localhost',
    port: Number(override.port || process.env.DB_PORT || 5432),
    database: override.database || process.env.DB_NAME || 'assignment2_db',
    user: override.user || process.env.DB_USER || 'postgres',
    password: override.password || process.env.DB_PASSWORD || 'postgres'
  });
}

const pool = createPool();

module.exports = {
  pool,
  createPool
};

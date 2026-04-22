const fs = require('fs');
const path = require('path');
const { pool } = require('./db');

async function initDb() {
  const schemaPath = path.join(__dirname, '..', 'sql', 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
  await pool.query(sql);
  console.log('Database schema initialized successfully.');
}

initDb()
  .then(() => pool.end())
  .catch((error) => {
    console.error('Failed to initialize database:', error.message);
    pool.end();
    process.exit(1);
  });

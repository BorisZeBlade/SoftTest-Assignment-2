require('dotenv').config();
const createApp = require('./app');
const { pool } = require('./db');

const PORT = Number(process.env.PORT || 3000);
const app = createApp(pool);

async function start() {
  try {
    await pool.query('SELECT 1');
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Unable to connect to the database:', error.message);
    process.exit(1);
  }
}

start();

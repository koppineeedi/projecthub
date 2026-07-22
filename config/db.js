// db.js: Database Connection Pool using mysql2/promise
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'Root',
  database: process.env.DB_NAME || 'projecthub',
  port: parseInt(process.env.DB_PORT || '3306'),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Helper wrapper to match Postgres query interface structure
const query = async (text, params) => {
  const [rows] = await pool.execute(text, params);
  return { rows };
};

console.log('MySQL Database pool initialized.');

module.exports = {
  query,
  pool
};

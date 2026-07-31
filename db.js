// db.js: Database Connection Pool supporting PostgreSQL (pg) and MySQL fallback
const { Pool } = require('pg');
const mysql = require('mysql2/promise');
require('dotenv').config();

let pool;
let isPostgres = true;

if (process.env.DB_TYPE === 'mysql') {
  isPostgres = false;
  pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'projecthub',
    port: parseInt(process.env.DB_PORT || '3306'),
    waitForConnections: true,
    connectionLimit: 10
  });
  console.log('DB: Initialized MySQL Pool.');
} else {
  // Default to PostgreSQL (Local or Neon Cloud DB)
  if (process.env.DATABASE_URL) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false }
    });
    console.log('DB: Initialized PostgreSQL Pool via DATABASE_URL (Cloud/Neon).');
  } else {
    pool = new Pool({
      host: process.env.PGHOST || process.env.DB_HOST || 'localhost',
      user: process.env.PGUSER || process.env.DB_USER || 'postgres',
      password: process.env.PGPASSWORD || process.env.DB_PASSWORD || 'postgres',
      database: process.env.PGDATABASE || process.env.DB_NAME || 'projecthub',
      port: parseInt(process.env.PGPORT || process.env.DB_PORT || '5432')
    });
    console.log('DB: Initialized PostgreSQL Local Pool.');
  }
}

const query = async (text, params) => {
  if (isPostgres) {
    return await pool.query(text, params);
  } else {
    // Cast limit/offset params if any to numbers for MySQL safety
    const safeParams = params ? params.map(p => typeof p === 'string' && /^\d+$/.test(p) ? Number(p) : p) : params;
    const [rows] = await pool.query(text, safeParams);
    return { rows };
  }
};


module.exports = {
  query,
  pool,
  isPostgres
};

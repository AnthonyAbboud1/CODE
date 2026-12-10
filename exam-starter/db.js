// TODO: Modify for exam (update database config if needed)
require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'exam_db',
  waitForConnections: true,
  connectionLimit: 10
});

module.exports = pool;

const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Helper funkcija za izvršavanje SQL upita
async function query(sql, params) {
  try {
    const [results] = await pool.execute(sql, params);
    return results;
  } catch (error) {
    console.error('Database error:', error);
    throw error;
  }
}

// Testiranje konekcije
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('Uspješno povezano s bazom podataka!');
    connection.release();
    return true;
  } catch (error) {
    console.error('Greška pri povezivanju s bazom:', error);
    throw error;
  }
}

module.exports = {
  pool,
  query,
  testConnection
};

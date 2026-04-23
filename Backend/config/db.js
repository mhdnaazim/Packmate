import mysql from 'mysql2'

export const db = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'sql123',
    database: process.env.DB_NAME || 'packmate',
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Debug: log connection on first use (mysql2 connects on first query)
db.on('error', (err) => console.error('[db] connection error:', err.message));

export default db;
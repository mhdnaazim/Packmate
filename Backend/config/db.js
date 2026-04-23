import mysql from 'mysql2'

export const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'sql123',
    database: 'packmate'
});

// Debug: log connection on first use (mysql2 connects on first query)
db.on('error', (err) => console.error('[db] connection error:', err.message));

export default db;
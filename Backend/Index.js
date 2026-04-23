import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();
import path from 'path';
import { fileURLToPath } from 'url';
import addRoutes from './routes/addRoute.js';
import authRoutes from './routes/authRoutes.js';
import packmateRoutes from './routes/packmate/index.js';
import adminRoutes from './routes/adminRoute.js';
import db from './config/db.js';
db.getConnection((err, conn) => {
  if (err) {
    console.error("❌ DB Error:", err);
  } else {
    console.log("✅ DB Connected");
    conn.release();
  }
});

// Suppress any request logging so terminal only shows "Server is running"
const _log = console.log;
console.log = (...args) => {
  const msg = args[0];
  if (typeof msg === 'string' && /^\[\d{4}-\d{2}-\d{2}T.*\] (GET|POST|PUT|DELETE)\s+\//.test(msg)) return;
  _log.apply(console, args);
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

// Log error responses to terminal so backend errors are visible
app.use((req, res, next) => {
  const originalJson = res.json.bind(res);
  res.json = function (body) {
    if (res.statusCode >= 400) {
      const msg = body?.error ?? (typeof body === 'string' ? body : JSON.stringify(body));
      console.error(`[Backend] ${req.method} ${req.originalUrl} → ${res.statusCode} ${msg}`);
    }
    return originalJson(body);
  };
  next();
});

app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://packmate-dhp9.onrender.com'
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
}));

// Uploads folder for estimate images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/add', addRoutes);
app.use('/api/packmate', packmateRoutes);
app.use('/api/admin', adminRoutes);

// Log unhandled errors and send 500
app.use((err, req, res, next) => {
  console.error('[Backend] Unhandled error:', err.message || err);
  if (err.stack) console.error(err.stack);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 8081;
app.listen(PORT, () => {
  const createNotificationsTable = `CREATE TABLE IF NOT EXISTS user_notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    booking_id INT NOT NULL,
    message VARCHAR(500) NOT NULL,
    is_read TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_notifications_user (user_id),
    INDEX idx_user_notifications_created (created_at)
  )`;
  db.query(createNotificationsTable, (err) => {
    if (err) console.error('[Backend] Could not ensure user_notifications table:', err.message);
  });
  console.log('Server is running');
});

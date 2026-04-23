import db from '../config/db.js';

// Get notifications for user (booking status updates, chat from company)
// Ensures table exists and backfills from current booking statuses if user has none yet.
export const getNotificationsForUser = (req, res) => {
  let user_id = req.query.user_id;
  if (user_id === undefined || user_id === null || user_id === '') {
    return res.status(400).json({ error: 'user_id required' });
  }
  user_id = Number(user_id);
  if (!Number.isInteger(user_id) || user_id < 1) {
    return res.status(400).json({ error: 'user_id must be a positive number' });
  }

  const createTableIfNeeded = (cb) => {
    const createSql = `CREATE TABLE IF NOT EXISTS user_notifications (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      booking_id INT NOT NULL,
      message VARCHAR(500) NOT NULL,
      is_read TINYINT(1) DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_user_notifications_user (user_id),
      INDEX idx_user_notifications_created (created_at)
    )`;
    db.query(createSql, (err) => {
      if (err) console.error('Error ensuring user_notifications table:', err.message);
      cb();
    });
  };

  let fetchRetried = false;
  const fetchAndReturn = () => {
    backfillFromBookings(user_id, () => {
      db.query(
        `SELECT n.id, n.booking_id, n.message, n.is_read, n.created_at
         FROM user_notifications n WHERE n.user_id = ? ORDER BY n.created_at DESC LIMIT 30`,
        [user_id],
        (err, results) => {
          if (err) {
            const isNoTable = err.code === 'ER_NO_SUCH_TABLE' || (err.message && err.message.includes("doesn't exist"));
            if (isNoTable && !fetchRetried) {
              fetchRetried = true;
              createTableIfNeeded(fetchAndReturn);
              return;
            }
            console.error('Error fetching user notifications:', err);
            return res.status(500).json({ error: 'Error fetching notifications' });
          }
          const list = Array.isArray(results) ? results : [];
          return res.status(200).json({ data: list });
        }
      );
    });
  };

  const backfillFromBookings = (uid, done) => {
    db.query(
      `SELECT b.id as booking_id, b.status, c.name as company_name
       FROM bookings b
       LEFT JOIN companies c ON b.company_id = c.id
       WHERE b.user_id = ? AND b.status IN ('Pending', 'Packing', 'Transit', 'Delivered', 'Cancelled')`,
      [uid],
      (err, bookings) => {
        if (err || !bookings || bookings.length === 0) return done();
        const list = Array.isArray(bookings) ? bookings : [];
        db.query('SELECT DISTINCT booking_id FROM user_notifications WHERE user_id = ?', [uid], (err2, existing) => {
          const existingIds = new Set(((err2 ? [] : existing) || []).map((r) => String(r.booking_id)));
          const toInsert = list.filter((b) => !existingIds.has(String(b.booking_id)));
          if (toInsert.length === 0) return done();
          let completed = 0;
          const onDone = () => {
            completed++;
            if (completed >= toInsert.length) done();
          };
          toInsert.forEach((b) => {
            const message = `Your booking #${b.booking_id} (${b.company_name || 'Company'}) is now ${b.status}`;
            db.query('INSERT INTO user_notifications (user_id, booking_id, message) VALUES (?, ?, ?)', [uid, b.booking_id, message], () => onDone());
          });
        });
      }
    );
  };

  createTableIfNeeded(fetchAndReturn);
};

// Mark a notification as read (user can only mark their own)
export const markNotificationRead = (req, res) => {
  const { id } = req.params;
  const user_id = req.body?.user_id ?? req.query?.user_id;
  if (!id || user_id === undefined || user_id === null) {
    return res.status(400).json({ error: 'notification id and user_id required' });
  }
  const uid = Number(user_id);
  if (!Number.isInteger(uid) || uid < 1) {
    return res.status(400).json({ error: 'user_id must be a positive number' });
  }
  const notifId = Number(id);
  if (!Number.isInteger(notifId) || notifId < 1) {
    return res.status(400).json({ error: 'notification id must be a positive number' });
  }
  db.query('UPDATE user_notifications SET is_read = 1 WHERE id = ? AND user_id = ?', [notifId, uid], (err, result) => {
    if (err) {
      console.error('Error marking notification read:', err);
      return res.status(500).json({ error: 'Error updating notification' });
    }
    res.status(200).json({ message: 'Marked as read', updated: result.affectedRows > 0 });
  });
};

// Clear all notifications for a user (delete all messages)
export const markAllNotificationsRead = (req, res) => {
  const user_id = req.query?.user_id ?? req.body?.user_id;
  if (user_id === undefined || user_id === null) {
    return res.status(400).json({ error: 'user_id required' });
  }
  const uid = Number(user_id);
  if (!Number.isInteger(uid) || uid < 1) {
    return res.status(400).json({ error: 'user_id must be a positive number' });
  }
  db.query('DELETE FROM user_notifications WHERE user_id = ?', [uid], (err, result) => {
    if (err) {
      console.error('[Backend] Error clearing notifications:', err.message);
      return res.status(500).json({ error: 'Error clearing notifications' });
    }
    console.log(`[Backend] Cleared all notifications for user ${uid}, deleted ${result.affectedRows} row(s)`);
    res.status(200).json({ message: 'All cleared', deleted: result.affectedRows });
  });
};

// Get user profile (by id - for logged-in customer)
export const getUserProfile = (req, res) => {
  const { id } = req.query;
  if (!id) {
    return res.status(400).json({ error: 'User id required' });
  }
  db.query('SELECT id, name, email, mobile, created_at FROM users WHERE id = ?', [id], (err, results) => {
    if (err) {
      console.error('Error fetching user profile:', err);
      return res.status(500).json({ error: 'Error fetching profile' });
    }
    if (!results.length) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.status(200).json({ data: results[0] });
  });
};

// Update user profile (name, mobile, optional password)
export const updateUserProfile = (req, res) => {
  const { id, name, mobile, password } = req.body;
  if (!id) {
    return res.status(400).json({ error: 'User id required' });
  }
  const updates = [];
  const values = [];
  if (name != null && String(name).trim() !== '') {
    updates.push('name = ?');
    values.push(String(name).trim());
  }
  if (mobile != null && String(mobile).trim() !== '') {
    updates.push('mobile = ?');
    values.push(String(mobile).trim());
  }
  if (password != null && String(password).trim() !== '') {
    updates.push('password = ?');
    values.push(String(password).trim());
  }
  if (updates.length === 0) {
    return res.status(400).json({ error: 'Provide name, mobile and/or password to update' });
  }
  values.push(id);
  const sql = `UPDATE users SET ${updates.join(', ')} WHERE id = ?`;
  db.query(sql, values, (err, result) => {
    if (err) {
      console.error('Error updating user profile:', err);
      return res.status(500).json({ error: 'Error updating profile' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    db.query('SELECT id, name, email, mobile, created_at FROM users WHERE id = ?', [id], (err2, results) => {
      if (err2 || !results.length) {
        return res.status(200).json({ message: 'Profile updated' });
      }
      res.status(200).json({ message: 'Profile updated', data: results[0] });
    });
  });
};

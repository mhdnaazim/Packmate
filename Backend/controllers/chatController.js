import db from '../config/db.js';

// Send message (sender_type: user, company, admin; sender_id: corresponding id)
export const sendMessage = (req, res) => {
  const { booking_id, sender_type, sender_id, message } = req.body;
  if (!booking_id || !sender_type || sender_id == null || !message || !message.trim()) {
    return res.status(400).json({ error: 'booking_id, sender_type, sender_id and message required' });
  }
  const sql = 'INSERT INTO chat_messages (booking_id, sender_type, sender_id, message) VALUES (?, ?, ?, ?)';
  const values = [booking_id, sender_type, sender_id, message.trim()];

  db.query(sql, values, (err, result) => {
    if (err) {
      console.error('Error sending message:', err);
      return res.status(500).json({ error: 'Error sending message' });
    }
    if (sender_type === 'company') {
      db.query(
        'SELECT b.user_id, c.name as company_name FROM bookings b LEFT JOIN companies c ON b.company_id = c.id WHERE b.id = ?',
        [booking_id],
        (err2, rows) => {
          if (!err2 && rows && rows[0]) {
            const userId = rows[0].user_id;
            const companyName = rows[0].company_name || 'Company';
            const notifMessage = `New message from ${companyName} on booking #${booking_id}`;
            db.query(
              'INSERT INTO user_notifications (user_id, booking_id, message) VALUES (?, ?, ?)',
              [userId, booking_id, notifMessage],
              (err3) => {
                if (err3) console.error('Error saving chat notification:', err3.message);
              }
            );
          }
        }
      );
    }
    res.status(200).json({ message: 'Message sent', id: result.insertId });
  });
};

// Get messages by booking (for poll-based chat)
export const getMessagesByBooking = (req, res) => {
  const { booking_id } = req.query;
  if (!booking_id) {
    return res.status(400).json({ error: 'booking_id required' });
  }
  const sql = 'SELECT * FROM chat_messages WHERE booking_id = ? ORDER BY created_at ASC';
  db.query(sql, [booking_id], (err, results) => {
    if (err) {
      console.error('Error fetching messages:', err);
      return res.status(500).json({ error: 'Error fetching messages' });
    }
    res.status(200).json({ data: results || [] });
  });
};

import db from '../config/db.js';

// Store payment (dummy success - for demo)
export const addPayment = (req, res) => {
  const { booking_id, amount, payment_method, txn_id } = req.body;
  
  if (!booking_id || amount == null || amount <= 0) {
    return res.status(400).json({ error: 'Valid booking_id and amount greater than 0 required' });
  }

  const status = (payment_method || '').toLowerCase() === 'cod' ? 'cod' : 'success';
  const method = payment_method || 'card';

  const sql = 'INSERT INTO payments (booking_id, amount, status, payment_method, transaction_id) VALUES (?, ?, ?, ?, ?)';
  const values = [booking_id, amount, status, method, txn_id || null];

  db.query(sql, values, (err, result) => {
    if (err) {
      console.error('[Backend] Error adding payment:', err);
      return res.status(500).json({ error: 'Error processing payment: ' + (err.message || 'Unknown error') });
    }
    res.status(200).json({ message: 'Payment successful', id: result.insertId, status: 'success' });
  });
};

// Get payments by booking (optional)
export const getPaymentsByBooking = (req, res) => {
  const { booking_id } = req.query;
  if (!booking_id) {
    return res.status(400).json({ error: 'booking_id required' });
  }
  db.query('SELECT * FROM payments WHERE booking_id = ? ORDER BY created_at DESC', [booking_id], (err, results) => {
    if (err) {
      console.error('Error fetching payments:', err);
      return res.status(500).json({ error: 'Error fetching payments' });
    }
    res.status(200).json({ data: results });
  });
};

// Get payments by company (for company dashboard earnings)
export const getPaymentsByCompany = (req, res) => {
  const { company_id } = req.query;
  if (!company_id) {
    return res.status(400).json({ error: 'company_id required' });
  }
  const sql = `SELECT p.*, b.user_id, b.from_location, b.to_location, b.status as booking_status 
               FROM payments p 
               JOIN bookings b ON p.booking_id = b.id 
               WHERE b.company_id = ? ORDER BY p.created_at DESC`;
  db.query(sql, [company_id], (err, results) => {
    if (err) {
      console.error('Error fetching company payments:', err);
      return res.status(500).json({ error: 'Error fetching payments' });
    }
    res.status(200).json({ data: results || [] });
  });
};

// Get payments by user
export const getPaymentsByUser = (req, res) => {
  const { user_id } = req.query;
  if (!user_id) {
    return res.status(400).json({ error: 'user_id required' });
  }
  const sql = `SELECT p.*, b.from_location, b.to_location, b.status as booking_status, c.name as company_name
               FROM payments p 
               JOIN bookings b ON p.booking_id = b.id 
               JOIN companies c ON b.company_id = c.id
               WHERE b.user_id = ? ORDER BY p.created_at DESC`;
  db.query(sql, [user_id], (err, results) => {
    if (err) {
      console.error('Error fetching user payments:', err);
      return res.status(500).json({ error: 'Error fetching payments' });
    }
    res.status(200).json({ data: results || [] });
  });
};

import db from '../config/db.js';

// Get admin profile (by id)
export const getAdminProfile = (req, res) => {
  const { id } = req.query;
  if (!id) {
    return res.status(400).json({ error: 'Admin id required' });
  }
  db.query('SELECT id, email, name, created_at FROM admin WHERE id = ?', [id], (err, results) => {
    if (err) {
      console.error('Error fetching admin profile:', err);
      return res.status(500).json({ error: 'Error fetching profile' });
    }
    if (!results.length) {
      return res.status(404).json({ error: 'Admin not found' });
    }
    res.status(200).json({ data: results[0] });
  });
};

// Update admin profile (name, password)
export const updateAdminProfile = (req, res) => {
  const { id, name, password } = req.body;
  if (!id) {
    return res.status(400).json({ error: 'Admin id required' });
  }
  const updates = [];
  const values = [];
  if (name != null && String(name).trim() !== '') {
    updates.push('name = ?');
    values.push(String(name).trim());
  }
  if (password != null && String(password).trim() !== '') {
    updates.push('password = ?');
    values.push(String(password).trim());
  }
  if (updates.length === 0) {
    return res.status(400).json({ error: 'Provide name and/or password to update' });
  }
  values.push(id);
  const sql = `UPDATE admin SET ${updates.join(', ')} WHERE id = ?`;
  db.query(sql, values, (err, result) => {
    if (err) {
      console.error('Error updating admin profile:', err);
      return res.status(500).json({ error: 'Error updating profile' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Admin not found' });
    }
    db.query('SELECT id, email, name, created_at FROM admin WHERE id = ?', [id], (err2, results) => {
      if (err2 || !results.length) {
        return res.status(200).json({ message: 'Profile updated' });
      }
      res.status(200).json({ message: 'Profile updated', data: results[0] });
    });
  });
};

// Get all users
export const getAllUsers = (req, res) => {
  db.query('SELECT id, name, email, mobile, created_at FROM users ORDER BY created_at DESC', (err, results) => {
    if (err) {
      console.error('Error fetching users:', err);
      return res.status(500).json({ error: 'Error fetching users' });
    }
    res.status(200).json({ data: results });
  });
};

// Get all companies (including pending/rejected for admin)
export const getAllCompanies = (req, res) => {
  db.query('SELECT * FROM companies ORDER BY created_at DESC', (err, results) => {
    if (err) {
      console.error('Error fetching companies:', err);
      return res.status(500).json({ error: 'Error fetching companies' });
    }
    res.status(200).json({ data: results });
  });
};

// Add company (admin only - with password and optional approved)
export const addCompany = (req, res) => {
  const { name, email, password, phone, location, address, description, truck_types, price_per_km, approved } = req.body;
  if (!name || !email || !phone || !location) {
    return res.status(400).json({ error: 'name, email, phone and location are required' });
  }
  const approvedVal = approved === 1 || approved === 2 ? approved : 1;
  const sql = `INSERT INTO companies (name, email, password, phone, location, address, description, truck_types, price_per_km, approved) 
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  const values = [
    name.trim(),
    email.trim(),
    password != null && String(password).trim() ? String(password).trim() : 'company123',
    phone.trim(),
    location.trim(),
    address != null ? String(address).trim() : '',
    description != null ? String(description).trim() : '',
    truck_types || 'small,medium,large',
    price_per_km != null && price_per_km !== '' ? parseFloat(price_per_km) : 0,
    approvedVal,
  ];
  db.query(sql, values, (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ error: 'A company with this email already exists' });
      }
      console.error('Error adding company:', err);
      return res.status(500).json({ error: 'Error adding company' });
    }
    res.status(201).json({ message: 'Company added', id: result.insertId });
  });
};

// Approve or reject company (approved: 1 = approved, 2 = rejected)
export const setCompanyApproval = (req, res) => {
  const { id } = req.params;
  const { approved } = req.body;
  if (approved !== 1 && approved !== 2) {
    return res.status(400).json({ error: 'approved must be 1 (approve) or 2 (reject)' });
  }
  db.query('UPDATE companies SET approved = ? WHERE id = ?', [approved, id], (err, result) => {
    if (err) {
      console.error('Error updating company:', err);
      return res.status(500).json({ error: 'Error updating company' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Company not found' });
    }
    res.status(200).json({ message: approved === 1 ? 'Company approved' : 'Company rejected' });
  });
};

// Get all bookings (with user and company names)
export const getAllBookings = (req, res) => {
  const sql = `SELECT b.*, u.name as user_name, u.email as user_email, u.mobile as user_mobile, 
               c.name as company_name, c.phone as company_phone 
               FROM bookings b 
               LEFT JOIN users u ON b.user_id = u.id 
               LEFT JOIN companies c ON b.company_id = c.id 
               ORDER BY b.created_at DESC`;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching bookings:', err);
      return res.status(500).json({ error: 'Error fetching bookings' });
    }
    res.status(200).json({ data: results });
  });
};

// Get all payments (with user and company names for admin reports)
export const getAllPayments = (req, res) => {
  const sql = `SELECT p.id, p.booking_id, p.amount, p.status, p.payment_method, p.transaction_id, p.created_at,
               b.user_id, b.company_id, b.status as booking_status, b.from_location, b.to_location,
               u.name as user_name, u.email as user_email,
               c.name as company_name
               FROM payments p
               LEFT JOIN bookings b ON p.booking_id = b.id
               LEFT JOIN users u ON b.user_id = u.id
               LEFT JOIN companies c ON b.company_id = c.id
               ORDER BY p.created_at DESC`;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching payments:', err);
      return res.status(500).json({ error: 'Error fetching payments' });
    }
    res.status(200).json({ data: results || [] });
  });
};

// Simple analytics (counts, totals + today)
export const getAnalytics = (req, res) => {
  const stats = {
    totalUsers: 0,
    totalCompanies: 0,
    totalBookings: 0,
    totalRevenue: 0,
    totalPayments: 0,
    totalReviews: 0,
    todayBookings: 0,
    todayRevenue: 0,
  };

  const num = (v) => (v !== undefined && v !== null ? Number(v) : 0);

  db.query('SELECT COUNT(*) as count FROM users', (err, r) => {
    if (!err && r && r[0]) stats.totalUsers = num(r[0].count);
    db.query('SELECT COUNT(*) as count FROM companies WHERE approved = 1', (err2, r2) => {
      if (!err2 && r2 && r2[0]) stats.totalCompanies = num(r2[0].count);
      db.query('SELECT COUNT(*) as count FROM bookings', (err3, r3) => {
        if (!err3 && r3 && r3[0]) stats.totalBookings = num(r3[0].count);
        db.query('SELECT COUNT(*) as count, COALESCE(SUM(amount), 0) as totalRevenue FROM payments WHERE status = ?', ['success'], (err4, r4) => {
          if (!err4 && r4 && r4[0]) {
            stats.totalPayments = num(r4[0].count);
            stats.totalRevenue = num(r4[0].totalRevenue);
          }
          db.query('SELECT COUNT(*) as count FROM reviews', (err5, r5) => {
            if (!err5 && r5 && r5[0]) stats.totalReviews = num(r5[0].count);
            db.query('SELECT COUNT(*) as count FROM bookings WHERE DATE(created_at) = CURDATE()', (err6, r6) => {
              if (!err6 && r6 && r6[0]) stats.todayBookings = num(r6[0].count);
              db.query('SELECT COALESCE(SUM(amount), 0) as total FROM payments WHERE status = ? AND DATE(created_at) = CURDATE()', ['success'], (err7, r7) => {
                if (!err7 && r7 && r7[0]) stats.todayRevenue = num(r7[0].total);
                res.status(200).json({ data: stats });
              });
            });
          });
        });
      });
    });
  });
};

// Get recent activity (bookings, payments, new users, companies, reviews) for dashboard
export const getRecentActivity = (req, res) => {
  const limit = 20;
  const activities = [];

  const done = () => {
    activities.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    res.status(200).json({ data: activities.slice(0, limit) });
  };

  const sqlBookings = `SELECT b.id, b.status, b.estimated_cost, b.created_at, u.name as user_name
    FROM bookings b LEFT JOIN users u ON b.user_id = u.id ORDER BY b.created_at DESC LIMIT 6`;
  db.query(sqlBookings, (err, rows) => {
    if (!err && rows) rows.forEach((b) => activities.push({ type: 'booking', title: `Booking #${b.id} · ${b.status}`, name: b.user_name || '—', created_at: b.created_at }));
    const sqlPayments = `SELECT p.id, p.amount, p.created_at, u.name as user_name
      FROM payments p LEFT JOIN bookings b ON p.booking_id = b.id LEFT JOIN users u ON b.user_id = u.id
      WHERE p.status = 'success' ORDER BY p.created_at DESC LIMIT 5`;
    db.query(sqlPayments, (err2, rows2) => {
      if (!err2 && rows2) rows2.forEach((p) => activities.push({ type: 'payment', title: `Payment ₹${Number(p.amount).toLocaleString()}`, name: p.user_name || '—', created_at: p.created_at }));
      db.query('SELECT id, name, created_at FROM users ORDER BY created_at DESC LIMIT 4', (err3, rows3) => {
        if (!err3 && rows3) rows3.forEach((u) => activities.push({ type: 'user', title: 'New user registered', name: u.name || '—', created_at: u.created_at }));
        db.query('SELECT id, name, approved, created_at FROM companies ORDER BY created_at DESC LIMIT 4', (err4, rows4) => {
          if (!err4 && rows4) rows4.forEach((c) => activities.push({ type: 'company', title: c.approved === 1 ? 'Company approved' : 'Company registered', name: c.name || '—', created_at: c.created_at }));
          db.query('SELECT r.id, r.rating, r.created_at, u.name as user_name FROM reviews r LEFT JOIN users u ON r.user_id = u.id ORDER BY r.created_at DESC LIMIT 4', (err5, rows5) => {
            if (!err5 && rows5) rows5.forEach((r) => activities.push({ type: 'review', title: `${r.rating} star review`, name: r.user_name || '—', created_at: r.created_at }));
            done();
          });
        });
      });
    });
  });
};

// Get notification counts (new items in last 24 hours)
export const getNotifications = (req, res) => {
  const notifications = {
    newUsers: 0,
    newCompanies: 0,
    newBookings: 0,
    newPayments: 0,
    newReviews: 0,
  };
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 19).replace('T', ' ');
  db.query('SELECT COUNT(*) as count FROM users WHERE created_at >= ?', [since], (err, r) => {
    if (!err && r[0]) notifications.newUsers = r[0].count;
    db.query('SELECT COUNT(*) as count FROM companies WHERE created_at >= ?', [since], (err2, r2) => {
      if (!err2 && r2[0]) notifications.newCompanies = r2[0].count;
      db.query('SELECT COUNT(*) as count FROM bookings WHERE created_at >= ?', [since], (err3, r3) => {
        if (!err3 && r3[0]) notifications.newBookings = r3[0].count;
        db.query('SELECT COUNT(*) as count FROM payments WHERE created_at >= ?', [since], (err4, r4) => {
          if (!err4 && r4[0]) notifications.newPayments = r4[0].count;
          db.query('SELECT COUNT(*) as count FROM reviews WHERE created_at >= ?', [since], (err5, r5) => {
            if (!err5 && r5[0]) notifications.newReviews = r5[0].count;
            res.status(200).json({ data: notifications });
          });
        });
      });
    });
  });
};

// Get all reviews (for admin reviews page)
export const getAllReviews = (req, res) => {
  const sql = `SELECT r.*, u.name as user_name, c.name as company_name 
               FROM reviews r 
               LEFT JOIN users u ON r.user_id = u.id 
               LEFT JOIN companies c ON r.company_id = c.id 
               ORDER BY r.created_at DESC`;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching reviews:', err);
      return res.status(500).json({ error: 'Error fetching reviews' });
    }
    res.status(200).json({ data: results || [] });
  });
};

// Update user details
export const updateUser = (req, res) => {
  const { id } = req.params;
  const { name, email, mobile } = req.body;
  if (!id) {
    return res.status(400).json({ error: 'User id required' });
  }
  const updates = [];
  const values = [];
  if (name != null) {
    updates.push('name = ?');
    values.push(name.trim());
  }
  if (email != null) {
    updates.push('email = ?');
    values.push(email.trim());
  }
  if (mobile != null) {
    updates.push('mobile = ?');
    values.push(mobile.trim());
  }
  if (updates.length === 0) {
    return res.status(400).json({ error: 'Provide name, email, or mobile to update' });
  }
  values.push(id);
  const sql = `UPDATE users SET ${updates.join(', ')} WHERE id = ?`;
  db.query(sql, values, (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ error: 'A user with this email already exists' });
      }
      console.error('Error updating user:', err);
      return res.status(500).json({ error: 'Error updating user' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.status(200).json({ message: 'User updated successfully' });
  });
};

// Delete user
export const deleteUser = (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM users WHERE id = ?', [id], (err, result) => {
    if (err) {
      console.error('Error deleting user:', err);
      return res.status(500).json({ error: 'Error deleting user' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.status(200).json({ message: 'User deleted successfully' });
  });
};
// Update company details
export const updateCompany = (req, res) => {
  const { id } = req.params;
  const { name, email, phone, location, address, description, truck_types, price_per_km, approved } = req.body;
  
  if (!id) {
    return res.status(400).json({ error: 'Company id required' });
  }

  const updates = [];
  const values = [];

  if (name != null) { updates.push('name = ?'); values.push(name.trim()); }
  if (email != null) { updates.push('email = ?'); values.push(email.trim()); }
  if (phone != null) { updates.push('phone = ?'); values.push(phone.trim()); }
  if (location != null) { updates.push('location = ?'); values.push(location.trim()); }
  if (address != null) { updates.push('address = ?'); values.push(address.trim()); }
  if (description != null) { updates.push('description = ?'); values.push(description.trim()); }
  if (truck_types != null) { updates.push('truck_types = ?'); values.push(truck_types); }
  if (price_per_km != null) { updates.push('price_per_km = ?'); values.push(parseFloat(price_per_km)); }
  if (approved != null) { updates.push('approved = ?'); values.push(approved); }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'No fields to update' });
  }

  values.push(id);
  const sql = `UPDATE companies SET ${updates.join(', ')} WHERE id = ?`;

  db.query(sql, values, (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ error: 'A company with this email already exists' });
      }
      console.error('Error updating company:', err);
      return res.status(500).json({ error: 'Error updating company' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Company not found' });
    }
    res.status(200).json({ message: 'Company updated successfully' });
  });
};

// Delete company
export const deleteCompany = (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM companies WHERE id = ?', [id], (err, result) => {
    if (err) {
      console.error('Error deleting company:', err);
      return res.status(500).json({ error: 'Error deleting company' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Company not found' });
    }
    res.status(200).json({ message: 'Company deleted successfully' });
  });
};

import db from '../config/db.js';

// Create booking
export const createBooking = (req, res) => {
  const { user_id, company_id, from_address, to_address, from_location, to_location, distance_km, house_type, truck_type, estimated_boxes, estimated_cost, booking_date, inventory_images } = req.body;
  
  let imgs = null;
  if (Array.isArray(inventory_images)) {
    imgs = inventory_images.length > 0 ? inventory_images.join(',') : null;
  } else if (typeof inventory_images === 'string') {
    if (inventory_images.startsWith('[')) {
      try {
        const parsed = JSON.parse(inventory_images);
        imgs = Array.isArray(parsed) && parsed.length > 0 ? parsed.join(',') : null;
      } catch (e) { imgs = inventory_images; }
    } else {
      imgs = inventory_images || null;
    }
  }

  const sql = `INSERT INTO bookings (user_id, company_id, from_address, to_address, from_location, to_location, distance_km, house_type, truck_type, estimated_boxes, estimated_cost, inventory_images, status, booking_date) 
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?)`;
  
  const values = [
    user_id, 
    company_id, 
    from_address || '', 
    to_address || '', 
    from_location || '', 
    to_location || '', 
    distance_km || 0, 
    house_type || null, 
    truck_type || 'medium', 
    estimated_boxes || 0, 
    estimated_cost || 0, 
    imgs, 
    booking_date || null
  ];

  // LOG TO FILE SO AGENT CAN SEE IT
  import('fs').then(fs => {
    const logInfo = {
      timestamp: new Date().toISOString(),
      body: req.body,
      imgs_derived: imgs,
      values_count: values.length
    };
    fs.appendFileSync('scratch/booking_logs.txt', JSON.stringify(logInfo, null, 2) + '\n---\n');
  }).catch(e => console.error('Log failed', e));

  db.query(sql, values, (err, result) => {
    if (err) {
      console.error('Error creating booking:', err);
      return res.status(500).json({ error: 'Error creating booking' });
    }
    const bookingId = result.insertId;
    // Notify user about new booking
    const welcomeMsg = `Success! Your booking #${bookingId} has been created and is awaiting company confirmation.`;
    db.query('INSERT INTO user_notifications (user_id, booking_id, message) VALUES (?, ?, ?)', [user_id, bookingId, welcomeMsg], (err2) => {
      if (err2) console.error('Error saving initial notification:', err2.message);
    });
    res.status(200).json({ message: 'Booking created', id: bookingId });
  });
};

// Get bookings by user
export const getBookingsByUser = (req, res) => {
  const { user_id } = req.query;
  if (!user_id) {
    return res.status(400).json({ error: 'user_id required' });
  }
  const sql = `SELECT b.*, c.name as company_name, c.phone as company_phone, c.location as company_location 
               FROM bookings b 
               LEFT JOIN companies c ON b.company_id = c.id 
               WHERE b.user_id = ? ORDER BY b.created_at DESC`;
  db.query(sql, [user_id], (err, results) => {
    if (err) {
      console.error('Error fetching bookings:', err);
      return res.status(500).json({ error: 'Error fetching bookings' });
    }
    res.status(200).json({ data: results });
  });
};

// Get bookings by company (with payment status)
export const getBookingsByCompany = (req, res) => {
  const { company_id } = req.query;
  if (!company_id) {
    return res.status(400).json({ error: 'company_id required' });
  }
  const sql = `SELECT b.*, u.name as user_name, u.email as user_email, u.mobile as user_mobile,
               (SELECT p.status FROM payments p WHERE p.booking_id = b.id ORDER BY p.created_at DESC LIMIT 1) as payment_status
               FROM bookings b 
               LEFT JOIN users u ON b.user_id = u.id 
               WHERE b.company_id = ? ORDER BY b.created_at DESC`;
  db.query(sql, [company_id], (err, results) => {
    if (err) {
      console.error('Error fetching company bookings:', err);
      return res.status(500).json({ error: 'Error fetching bookings' });
    }
    res.status(200).json({ data: results });
  });
};

// Update booking status (Packing, Transit, Delivered)
// Company can only pick an order (move from Pending) if user has paid or selected COD.
export const updateBookingStatus = (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const allowed = ['Pending', 'Packing', 'Transit', 'Delivered'];
  if (!status || !allowed.includes(status)) {
    return res.status(400).json({ error: 'Invalid status. Use: Pending, Packing, Transit, Delivered' });
  }

  const checkAndUpdate = () => {
    const sql = 'UPDATE bookings SET status = ? WHERE id = ?';
    db.query(sql, [status, id], (err, result) => {
      if (err) {
        console.error('Error updating booking:', err);
        return res.status(500).json({ error: 'Error updating booking' });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Booking not found' });
      }
      db.query('SELECT b.user_id, c.name as company_name FROM bookings b LEFT JOIN companies c ON b.company_id = c.id WHERE b.id = ?', [id], (err2, rows) => {
        if (!err2 && rows && rows[0]) {
          const notifyStatuses = ['Packing', 'Transit', 'Delivered'];
          if (notifyStatuses.includes(status)) {
            const userId = rows[0].user_id;
            const companyName = rows[0].company_name || 'Company';
            const message = `Your booking #${id} (${companyName}) is now ${status}`;
            db.query('INSERT INTO user_notifications (user_id, booking_id, message) VALUES (?, ?, ?)', [userId, id, message], (err3) => {
              if (err3) console.error('Error saving user notification:', err3.message);
            });
          }
        }
        res.status(200).json({ message: 'Status updated', status });
      });
    });
  };

  // If moving out of Pending (picking the order), require payment or COD
  if (status !== 'Pending') {
    db.query('SELECT status FROM bookings WHERE id = ?', [id], (err, rows) => {
      if (err) {
        console.error('Error fetching booking:', err);
        return res.status(500).json({ error: 'Error updating booking' });
      }
      if (!rows || rows.length === 0) {
        return res.status(404).json({ error: 'Booking not found' });
      }
      const currentStatus = rows[0].status;
      if (currentStatus !== 'Pending') {
        return checkAndUpdate();
      }
      db.query(
        "SELECT 1 FROM payments WHERE booking_id = ? AND status IN ('success', 'cod') LIMIT 1",
        [id],
        (err2, payRows) => {
          if (err2) {
            console.error('Error checking payment:', err2.message);
            return res.status(500).json({ error: 'Error updating booking' });
          }
          if (!payRows || payRows.length === 0) {
            return res.status(400).json({
              error: 'Customer must complete payment or select Cash on Delivery before you can pick this order.',
            });
          }
          checkAndUpdate();
        }
      );
    });
  } else {
    checkAndUpdate();
  }
};

// Get single booking with items (for tracker / detail)
export const getBookingById = (req, res) => {
  const { id } = req.params;
  const sql = `SELECT b.*, c.name as company_name, c.phone as company_phone, c.location as company_location, c.email as company_email,
               u.name as user_name, u.email as user_email, u.mobile as user_mobile
               FROM bookings b
               LEFT JOIN companies c ON b.company_id = c.id
               LEFT JOIN users u ON b.user_id = u.id
               WHERE b.id = ?`;
  db.query(sql, [id], (err, rows) => {
    if (err) {
      console.error('Error fetching booking:', err);
      return res.status(500).json({ error: 'Error fetching booking' });
    }
    if (!rows || rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    const booking = rows[0];
    db.query('SELECT * FROM booking_items WHERE booking_id = ?', [id], (err2, items) => {
      if (err2) {
        return res.status(200).json({ data: { ...booking, items: [] } });
      }
      res.status(200).json({ data: { ...booking, items: items || [] } });
    });
  });
};

// Cancel booking (user only, only when status is Pending — before Packing)
export const cancelBookingByUser = (req, res) => {
  const { id } = req.params;
  const { user_id } = req.body;
  if (!user_id) {
    return res.status(400).json({ error: 'user_id required' });
  }
  db.query('SELECT id, user_id, status FROM bookings WHERE id = ?', [id], (err, rows) => {
    if (err) {
      console.error('Error fetching booking:', err);
      return res.status(500).json({ error: 'Error cancelling booking' });
    }
    if (!rows || rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    const booking = rows[0];
    if (Number(booking.user_id) !== Number(user_id)) {
      return res.status(403).json({ error: 'You can only cancel your own booking' });
    }
    if (booking.status !== 'Pending') {
      return res.status(400).json({
        error: 'Booking can only be cancelled before Packing. It is already in progress.',
      });
    }
    db.query('UPDATE bookings SET status = ? WHERE id = ?', ['Cancelled', id], (err2, result) => {
      if (err2) {
        console.error('Error cancelling booking:', err2);
        return res.status(500).json({ error: 'Error cancelling booking' });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Booking not found' });
      }
      res.status(200).json({ message: 'Booking cancelled', status: 'Cancelled' });
    });
  });
};

// Add booking items (when creating booking)
export const addBookingItems = (req, res) => {
  const { booking_id, items } = req.body;
  if (!booking_id || !Array.isArray(items)) {
    return res.status(400).json({ error: 'booking_id and items array required' });
  }
  if (items.length === 0) {
    return res.status(200).json({ message: 'No items to add' });
  }
  const sql = 'INSERT INTO booking_items (booking_id, item_type, quantity, notes) VALUES (?, ?, ?, ?)';
  let done = 0;
  const total = items.length;
  for (const it of items) {
    const values = [booking_id, it.item_type || 'item', it.quantity || 1, it.notes || null];
    db.query(sql, values, (err) => {
      if (err) console.error('Error adding booking item:', err);
      done++;
      if (done === total) {
        res.status(200).json({ message: 'Items added' });
      }
    });
  }
};

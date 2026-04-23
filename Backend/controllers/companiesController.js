import db from '../config/db.js';

// Add company (self-registration, pending approval; with password for login)
export const addCompany = (req, res) => {
  const { name, email, password, phone, location, address, description, truck_types, price_per_km } = req.body;
  if (!name || !email || !phone || !location) {
    return res.status(400).json({ error: 'name, email, phone and location are required' });
  }
  const sql = `INSERT INTO companies (name, email, password, phone, location, address, description, truck_types, price_per_km, approved) 
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`;
  const values = [
    name.trim(),
    email.trim(),
    (password != null && String(password).trim()) ? String(password).trim() : '',
    phone.trim(),
    location.trim(),
    address != null ? String(address).trim() : '',
    description != null ? String(description).trim() : '',
    truck_types || 'small,medium,large',
    price_per_km != null && price_per_km !== '' ? parseFloat(price_per_km) : 0,
  ];

  db.query(sql, values, (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ error: 'A company with this email already exists' });
      }
      console.error('Error adding company:', err);
      return res.status(500).json({ error: 'Error adding company' });
    }
    res.status(201).json({ message: 'Company registered. Pending admin approval.', id: result.insertId });
  });
};

// Update company profile (company can update own: name, phone, location, address, description, truck_types, price_per_km)
export const updateCompanyProfile = (req, res) => {
  const { id } = req.params;
  const { name, phone, location, address, description, truck_types, price_per_km } = req.body;
  if (!id) {
    return res.status(400).json({ error: 'Company id required' });
  }
  const updates = [];
  const values = [];
  if (name != null && String(name).trim() !== '') {
    updates.push('name = ?');
    values.push(String(name).trim());
  }
  if (phone != null && String(phone).trim() !== '') {
    updates.push('phone = ?');
    values.push(String(phone).trim());
  }
  if (location != null && String(location).trim() !== '') {
    updates.push('location = ?');
    values.push(String(location).trim());
  }
  if (address !== undefined) {
    updates.push('address = ?');
    values.push(address != null ? String(address).trim() : '');
  }
  if (description !== undefined) {
    updates.push('description = ?');
    values.push(description != null ? String(description).trim() : '');
  }
  if (truck_types != null && String(truck_types).trim() !== '') {
    updates.push('truck_types = ?');
    values.push(String(truck_types).trim());
  }
  if (price_per_km !== undefined && price_per_km !== '') {
    updates.push('price_per_km = ?');
    values.push(parseFloat(price_per_km) || 0);
  }
  if (updates.length === 0) {
    return res.status(400).json({ error: 'No fields to update' });
  }
  values.push(id);
  const sql = `UPDATE companies SET ${updates.join(', ')} WHERE id = ?`;
  db.query(sql, values, (err, result) => {
    if (err) {
      console.error('Error updating company:', err);
      return res.status(500).json({ error: 'Error updating profile' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Company not found' });
    }
    db.query('SELECT id, name, email, phone, location, address, description, truck_types, price_per_km, approved FROM companies WHERE id = ?', [id], (err2, rows) => {
      if (err2 || !rows.length) {
        return res.status(200).json({ message: 'Profile updated' });
      }
      res.status(200).json({ message: 'Profile updated', data: rows[0] });
    });
  });
};

// Get companies - optional filter by location, with average rating from reviews
export const getCompanies = (req, res) => {
  const { location } = req.query;
  let sql = `SELECT c.*, COALESCE(ROUND(r.avg_rating, 1), 0) as rating 
             FROM companies c 
             LEFT JOIN (SELECT company_id, AVG(rating) as avg_rating FROM reviews GROUP BY company_id) r ON c.id = r.company_id 
             WHERE c.approved = 1`;
  const values = [];

  if (location && location.trim()) {
    sql += ' AND (c.location LIKE ? OR c.address LIKE ?)';
    const loc = `%${location.trim()}%`;
    values.push(loc, loc);
  }
  sql += ' ORDER BY c.name';

  db.query(sql, values, (err, results) => {
    if (err) {
      console.error('Error fetching companies:', err);
      return res.status(500).json({ error: 'Error fetching companies' });
    }
    res.status(200).json({ data: results || [] });
  });
};

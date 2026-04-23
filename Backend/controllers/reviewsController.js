import db from '../config/db.js';

// Add review and rating
export const addReview = (req, res) => {
  const { user_id, company_id, booking_id, rating, review_text } = req.body;
  if (!user_id || !company_id || !rating || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'user_id, company_id and rating (1-5) required' });
  }
  const sql = 'INSERT INTO reviews (user_id, company_id, booking_id, rating, review_text) VALUES (?, ?, ?, ?, ?)';
  const values = [user_id, company_id, booking_id || null, rating, review_text || ''];

  db.query(sql, values, (err, result) => {
    if (err) {
      console.error('Error adding review:', err);
      return res.status(500).json({ error: 'Error adding review' });
    }
    res.status(200).json({ message: 'Review added', id: result.insertId });
  });
};

// Get reviews by company
export const getReviewsByCompany = (req, res) => {
  const { company_id } = req.query;
  if (!company_id) {
    return res.status(400).json({ error: 'company_id required' });
  }
  const sql = `SELECT r.*, u.name as user_name FROM reviews r 
               LEFT JOIN users u ON r.user_id = u.id 
               WHERE r.company_id = ? ORDER BY r.created_at DESC`;
  db.query(sql, [company_id], (err, results) => {
    if (err) {
      console.error('Error fetching reviews:', err);
      return res.status(500).json({ error: 'Error fetching reviews' });
    }
    res.status(200).json({ data: results });
  });
};

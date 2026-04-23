import express from 'express';
import { addPayment, getPaymentsByBooking, getPaymentsByCompany, getPaymentsByUser } from '../../controllers/paymentsController.js';

const router = express.Router();

router.post('/', addPayment);
router.get('/', (req, res) => {
  const { company_id, user_id, booking_id } = req.query;
  
  if (company_id) {
    return getPaymentsByCompany(req, res);
  } else if (user_id) {
    return getPaymentsByUser(req, res);
  } else if (booking_id) {
    return getPaymentsByBooking(req, res);
  } else {
    // Default to a 400 if no valid identifier is provided
    return res.status(400).json({ error: 'company_id, user_id, or booking_id is required' });
  }
});

export default router;

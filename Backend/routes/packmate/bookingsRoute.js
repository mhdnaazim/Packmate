import express from 'express';
import {
  createBooking,
  getBookingsByUser,
  getBookingsByCompany,
  updateBookingStatus,
  getBookingById,
  cancelBookingByUser,
  addBookingItems,
} from '../../controllers/bookingsController.js';

const router = express.Router();

router.post('/', createBooking);
router.get('/user', getBookingsByUser);
router.get('/company', getBookingsByCompany);
router.get('/:id', getBookingById);
router.put('/:id/status', updateBookingStatus);
router.put('/:id/cancel', cancelBookingByUser);
router.post('/items', addBookingItems);

export default router;

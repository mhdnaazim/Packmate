import express from 'express';
import {
  getAdminProfile,
  updateAdminProfile,
  getAllUsers,
  getAllCompanies,
  addCompany,
  setCompanyApproval,
  getAllBookings,
  getAllPayments,
  getAnalytics,
  getRecentActivity,
  getNotifications,
  getAllReviews,
  updateUser,
  deleteUser,
  updateCompany,
  deleteCompany,
} from '../controllers/adminController.js';

const router = express.Router();

router.get('/profile', getAdminProfile);
router.get('/notifications', getNotifications);
router.put('/profile', updateAdminProfile);
router.get('/users', getAllUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.get('/companies', getAllCompanies);
router.post('/companies', addCompany);
router.put('/companies/:id', updateCompany);
router.delete('/companies/:id', deleteCompany);
router.put('/companies/:id/approval', setCompanyApproval);
router.get('/bookings', getAllBookings);
router.get('/payments', getAllPayments);
router.get('/analytics', getAnalytics);
router.get('/recent-activity', getRecentActivity);
router.get('/reviews', getAllReviews);

export default router;

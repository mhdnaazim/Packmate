import express from 'express';
import { getUserProfile, updateUserProfile, getNotificationsForUser, markNotificationRead, markAllNotificationsRead } from '../../controllers/userController.js';

const router = express.Router();

router.get('/profile', getUserProfile);
router.get('/notifications', getNotificationsForUser);
router.delete('/notifications', markAllNotificationsRead);
router.put('/notifications/read-all', markAllNotificationsRead);
router.put('/notifications/:id/read', markNotificationRead);
router.put('/profile', updateUserProfile);

export default router;

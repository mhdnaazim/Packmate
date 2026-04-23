import express from 'express';
import { sendMessage, getMessagesByBooking } from '../../controllers/chatController.js';

const router = express.Router();

router.post('/', sendMessage);
router.get('/', getMessagesByBooking);

export default router;

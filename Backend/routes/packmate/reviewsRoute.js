import express from 'express';
import { addReview, getReviewsByCompany } from '../../controllers/reviewsController.js';

const router = express.Router();

router.post('/', addReview);
router.get('/', getReviewsByCompany);

export default router;

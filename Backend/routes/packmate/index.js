import express from 'express';
import companiesRoute from './companiesRoute.js';
import bookingsRoute from './bookingsRoute.js';
import paymentsRoute from './paymentsRoute.js';
import reviewsRoute from './reviewsRoute.js';
import chatRoute from './chatRoute.js';
import estimateRoute from './estimateRoute.js';
import userRoute from './userRoute.js';

const router = express.Router();

router.use('/companies', companiesRoute);
router.use('/bookings', bookingsRoute);
router.use('/payments', paymentsRoute);
router.use('/reviews', reviewsRoute);
router.use('/chat', chatRoute);
router.use('/estimate', estimateRoute);
router.use('/user', userRoute);

export default router;

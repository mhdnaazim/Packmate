import express from 'express';
import { addCompany, getCompanies, updateCompanyProfile } from '../../controllers/companiesController.js';

const router = express.Router();

router.post('/', addCompany);
router.get('/', getCompanies);
router.put('/:id', updateCompanyProfile);

export default router;

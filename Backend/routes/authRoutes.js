import express from 'express'
import { login, userLogin, adminLogin, companyLogin } from '../controllers/auth.js'

const router = express.Router();

router.post("/login", login);
router.post("/userLogin", userLogin);
router.post("/adminLogin", adminLogin);
router.post("/companyLogin", companyLogin);

export default router;

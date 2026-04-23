import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { estimateCost, processImages, getDistance } from '../../controllers/estimateController.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Multer: store uploads in Backend/uploads (create if not exists)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const cleanName = (file.originalname || 'image').replace(/\s+/g, '_');
    cb(null, Date.now() + '-' + cleanName);
  },
});
const upload = multer({ storage });

const router = express.Router();

router.post('/cost', estimateCost);
router.get('/distance', getDistance);
router.post('/images', upload.array('images', 20), processImages);

export default router;

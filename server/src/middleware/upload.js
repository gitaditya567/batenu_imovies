import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';

export const uploadImages = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 20 },
  fileFilter: (_req, file, cb) => {
    if (/^image\/(jpeg|png|webp)$/.test(file.mimetype)) cb(null, true);
    else cb(ApiError.badRequest('Envie fotos em JPG, PNG ou WEBP'));
  },
}).array('images', 20);

import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { saveImage } from '../services/storage.service.js';

export const uploadPropertyImages = asyncHandler(async (req, res) => {
  if (!req.files?.length) throw ApiError.badRequest('Selecione pelo menos uma foto');
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const data = await Promise.all(req.files.map((f) => saveImage(f, baseUrl)));
  res.status(201).json({ data });
});

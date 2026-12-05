import mongoose from 'mongoose';
import { env } from '../config/env.js';

export function notFound(req, res) {
  res.status(404).json({ message: `Rota não encontrada: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, _req, res, _next) {
  let status = err.status || 500;
  let message = err.message || 'Erro interno';
  let details = err.details;

  if (err instanceof mongoose.Error.ValidationError) {
    status = 400;
    message = 'Dados inválidos';
    details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  } else if (err instanceof mongoose.Error.CastError) {
    status = 400;
    message = 'Identificador inválido';
  } else if (err.code === 11000) {
    status = 409;
    message = 'Já existe um cadastro com esses dados';
  } else if (err.name === 'MulterError') {
    status = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'Cada foto pode ter no máximo 10 MB' : err.message;
  }

  if (status >= 500 && !env.isTest) console.error(err);
  res.status(status).json({ message: status >= 500 && env.isProd ? 'Erro interno' : message, details });
}

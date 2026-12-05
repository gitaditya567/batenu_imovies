import { User } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { COOKIE_NAME, setAuthCookie, signToken } from '../middleware/auth.js';

const respondWithSession = (res, user, status = 200) => {
  const token = signToken(user);
  setAuthCookie(res, token);
  res.status(status).json({ user, token });
};

export const register = asyncHandler(async (req, res) => {
  const exists = await User.exists({ email: req.body.email });
  if (exists) throw ApiError.conflict('Este e-mail já está cadastrado');
  const user = await User.create(req.body);
  respondWithSession(res, user, 201);
});

export const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+password');
  if (!user || !(await user.comparePassword(req.body.password))) {
    throw ApiError.unauthorized('E-mail ou senha incorretos');
  }
  respondWithSession(res, user);
});

export const logout = (_req, res) => {
  res.clearCookie(COOKIE_NAME);
  res.json({ ok: true });
};

export const me = (req, res) => res.json({ user: req.user });

export const updateMe = asyncHandler(async (req, res) => {
  const { role, ...rest } = req.body;
  if (role && req.user.role === 'admin') throw ApiError.badRequest('Administradores não mudam de perfil');
  Object.assign(req.user, rest, role ? { role } : {});
  await req.user.save();
  res.json({ user: req.user });
});

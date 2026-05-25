const authService = require('../services/authService');
const { validate, registerSchema, loginSchema } = require('../utils/validators');

async function register(req, res, next) {
  try {
    const data = validate(registerSchema, req.body);
    const result = await authService.registerUser(data);
    res.status(201).json({ user: result.user, token: result.token, message: 'Usuario registrado exitosamente' });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const data = validate(loginSchema, req.body);
    const result = await authService.loginUser(data);
    res.status(200).json({ user: result.user, token: result.token });
  } catch (err) {
    next(err);
  }
}

async function logout(req, res) {
  res.status(200).json({ success: true, message: 'Logged out' });
}

async function me(req, res) {
  res.status(200).json({ user: req.user });
}

module.exports = { register, login, logout, me };

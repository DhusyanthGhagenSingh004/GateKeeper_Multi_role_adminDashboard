const authService = require('../services/auth.service');
const { loginSchema } = require('../validators/auth.schema');

const ACCESS_TOKEN_MAX_AGE = 15 * 60 * 1000;
const REFRESH_TOKEN_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

function isSecure() {
  return process.env.NODE_ENV === 'production';
}

function getSameSite() {
  // Cross-origin deployments (Vercel frontend ↔ Render backend) require
  // sameSite: 'none' + secure: true for cookies to be sent cross-domain.
  // In development, 'lax' works fine on the same localhost origin.
  return process.env.NODE_ENV === 'production' ? 'none' : 'lax';
}

function setAuthCookies(res, accessToken, refreshToken) {
  const secure = isSecure();
  const sameSite = getSameSite();

  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    secure,
    sameSite,
    maxAge: ACCESS_TOKEN_MAX_AGE,
    path: '/',
  });

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure,
    sameSite,
    maxAge: REFRESH_TOKEN_MAX_AGE,
    path: '/',
  });
}

function clearAuthCookies(res) {
  const secure = isSecure();
  const sameSite = getSameSite();
  res.clearCookie('accessToken', { httpOnly: true, secure, sameSite, path: '/' });
  res.clearCookie('refreshToken', { httpOnly: true, secure, sameSite, path: '/' });
}

async function login(req, res, next) {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const result = await authService.login(email, password);

    setAuthCookies(res, result.accessToken, result.refreshToken);

    res.json({
      user: {
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
        role: result.user.role,
        permissions: result.user.permissions,
      },
    });
  } catch (err) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: err.errors[0].message });
    }
    if (err.isOperational) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    next(err);
  }
}

async function refresh(req, res, next) {
  try {
    const oldRefreshToken = req.cookies?.refreshToken;

    const result = await authService.refresh(oldRefreshToken);

    setAuthCookies(res, result.accessToken, result.refreshToken);

    res.json({
      user: {
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
        role: result.user.role,
        permissions: result.user.permissions,
      },
    });
  } catch (err) {
    clearAuthCookies(res);
    if (err.isOperational) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    next(err);
  }
}

async function logout(req, res, next) {
  try {
    const refreshToken = req.cookies?.refreshToken;

    await authService.logout(refreshToken);

    clearAuthCookies(res);

    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
}

async function me(req, res, next) {
  try {
    const result = await authService.getMe(req.user.id);

    res.json({
      id: result.id,
      name: result.name,
      email: result.email,
      role: result.role,
      permissions: result.permissions,
    });
  } catch (err) {
    if (err.isOperational) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    next(err);
  }
}

module.exports = { login, refresh, logout, me };

const jwt = require('jsonwebtoken');
const User = require('../models/User');

const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const httpError = (status, message) => Object.assign(new Error(message), { status });

const auth = wrap(async (req, res, next) => {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Bearer ')) throw httpError(401, 'Authentication required');
  let payload;
  try { payload = jwt.verify(h.slice(7), process.env.JWT_SECRET); }
  catch { throw httpError(401, 'Invalid or expired token'); }
  const user = await User.findById(payload.id).select('-password');
  if (!user) throw httpError(401, 'User no longer exists');
  req.user = user;
  next();
});

const adminOnly = (req, res, next) =>
  req.user.role === 'admin' ? next() : next(httpError(403, 'Admin access required'));

module.exports = { auth, adminOnly, wrap, httpError };

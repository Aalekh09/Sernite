import jwt from 'jsonwebtoken';
import { User, Admin } from './models.js';

export const sign = (account, role) => jwt.sign({ id: account._id, role }, process.env.JWT_SECRET, { expiresIn: '1d' });

// Reads the token if there is one; returns the account or null
async function identify(req) {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const { id, role, iat } = jwt.verify(token, process.env.JWT_SECRET);
    const found = await (role === 'admin' ? Admin : User).findById(id);
    if (found?.passwordChangedAt && typeof iat === 'number' && Math.floor(found.passwordChangedAt.getTime() / 1000) > iat) return null;
    return found && { id: found.id, name: found.name, email: found.email, role };
  } catch {
    return null;
  }
}

export const optionalAuth = async (req, res, next) => { req.account = await identify(req); next(); };

export const requireRole = (role) => async (req, res, next) => {
  req.account = await identify(req);
  if (!req.account) return res.status(401).json({ message: 'Please log in' });
  if (req.account.role !== role) return res.status(403).json({ message: 'Access denied' });
  next();
};

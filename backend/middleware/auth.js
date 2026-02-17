import jwt from 'jsonwebtoken';

// Middleware: requireAuth

// Protects routes that only the dashboard admin should access.
// Reads the JWT from the Authorization header: "Bearer <token>"
export const requireAuth = (req, res, next) => {
  // Skip auth entirely in development if no JWT_SECRET is configured
  if (process.env.NODE_ENV !== 'production' && !process.env.JWT_SECRET) {
    req.user = { username: 'dev', role: 'admin' };
    return next();
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }

  const token = authHeader.split(' ')[1]; // "Bearer eyJhbG..." -> "eyJhbG..."

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'dev-secret-change-in-production'
    );
    req.user = decoded; // { username: "admin", role: "admin", iat: ..., exp: ... }
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};
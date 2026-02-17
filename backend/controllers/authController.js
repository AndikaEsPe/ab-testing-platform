import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';


// POST /api/auth/login
export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password required' });
    }

    // Check username
    const adminUsername = process.env.ADMIN_USERNAME || 'admin';
    if (username !== adminUsername) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check password against bcrypt hash
    const adminHash = process.env.ADMIN_PASSWORD_HASH;
    if (!adminHash || adminHash.trim() === '') {
      // No hash configured — use development fallback
      if (password !== 'admin123') {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }
      // password === 'admin123' falls through to sign JWT below
    } else {
      const valid = await bcrypt.compare(password, adminHash);
      if (!valid) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }
    }

    // Sign JWT
    const token = jwt.sign(
      { username, role: 'admin' },
      process.env.JWT_SECRET || 'dev-secret-change-in-production',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({ success: true, token, username });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Login failed' });
  }
};


// GET /api/auth/verify
// Frontend calls this on page load to check if stored token is still valid.
export const verifyToken = (req, res) => {
  res.json({ success: true, user: req.user });
};
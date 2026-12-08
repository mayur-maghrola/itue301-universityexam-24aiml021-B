import jwt from 'jsonwebtoken';

export function authGuard(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authorization token required' });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ message: 'Authorization token missing' });
  }

  try {
    const secret = process.env.JWT_SECRET || 'swiftparcel_exam_jwt_secret_2026';
    const decoded = jwt.verify(token, secret);
    req.user = {
      _id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      name: decoded.name,
    };
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

import { getAuth } from '@clerk/express';

export function requireAuth(req, res, next) {
  const { isAuthenticated, userId } = getAuth(req);
  if (!isAuthenticated) return res.status(401).json({ error: 'Not logged in' });

  req.userId = userId; 
  next();
}

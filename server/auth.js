import { getAuth } from '@clerk/express';

// Middleware: protects routes so only users logged in with Clerk can use them.
// Clerk verifies the session token; we just read the user id from it.
export function requireAuth(req, res, next) {
  const { isAuthenticated, userId } = getAuth(req);
  if (!isAuthenticated) return res.status(401).json({ error: 'Not logged in' });

  req.userId = userId; // e.g. "user_2abc..."
  next();
}

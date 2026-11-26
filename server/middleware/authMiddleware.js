const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * protect — Verifies the JWT token attached to the request.
 * Attaches the authenticated user object to req.user.
 * Rejects with 401 if no token, invalid token, or user not found.
 */
const protect = async (req, res, next) => {
  let token;

  // Accept token from Authorization header: "Bearer <token>"
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized. No token provided.',
    });
  }

  try {
    // Verify signature and expiration
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user to request (exclude passwordHash from the query)
    const user = await User.findById(decoded.id).select('-passwordHash');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. User account not found.',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    // Covers TokenExpiredError, JsonWebTokenError, etc.
    return res.status(401).json({
      success: false,
      message: 'Not authorized. Token is invalid or expired.',
    });
  }
};

/**
 * authorize — Restricts access to specific user roles (e.g. 'admin').
 * Rejects with 403 if user's role is not included.
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: role '${req.user?.role}' is not authorized to access this resource.`,
      });
    }
    next();
  };
};

module.exports = { protect, authorize };

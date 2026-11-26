/**
 * authorize — Role-based access control middleware.
 * Must be used AFTER the `protect` middleware.
 *
 * Usage:
 *   router.get('/admin/data', protect, authorize('admin'), controller)
 *   router.get('/staff', protect, authorize('admin', 'staff'), controller)
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Please log in.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. This resource requires one of these roles: [${allowedRoles.join(', ')}].`,
      });
    }

    next();
  };
};

module.exports = { authorize };

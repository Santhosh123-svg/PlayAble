
const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to perform this action",
      });
    }

    next();
  };
};

const requirePasswordChanged = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  if (req.user.mustChangePassword) {
    return res.status(403).json({
      success: false,
      message: "Please change your temporary password first",
    });
  }

  next();
};

module.exports = {
  requireRole,
  requirePasswordChanged,
};

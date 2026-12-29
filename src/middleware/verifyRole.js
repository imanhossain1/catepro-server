
// User Role Verify Middleware

export const verifyRole = (...allowedRoles) => {
  return (req, res, next) => {
    // Token verify হয়েছে কি না পরীক্ষা
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Please login first",
      });
    }
   console.log('User role:', req.user.role);
    // User-এর Role অনুমোদিত কি না পরীক্ষা
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource",
      });
    }

    // Role সঠিক হলে পরবর্তী কাজ চলবে
    next();
  };
};

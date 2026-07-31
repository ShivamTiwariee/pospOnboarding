const jwt = require('jsonwebtoken');
const Role = require('../models/Role');
const User = require('../models/User');

const authenticate = async (req, res, next) => {
  try {
    let token = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.query.token) {
      token = req.query.token;
    }

    if (!token) {
      return res.status(401).json({ message: 'Authentication token missing or invalid' });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Fetch fresh user data with Role
    const user = await User.findByPk(decoded.id, {
      include: [{ model: Role, as: 'role' }]
    });
    if (!user) {
      return res.status(401).json({ message: 'User session invalid, please log in again.' });
    }
    
    if (user.status === 'suspended') {
      return res.status(403).json({ message: 'User account is suspended' });
    }
    
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token', error: error.message });
  }
};

// Check if user has one of the allowed role names
const requireRole = (roleNames) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(403).json({ message: 'Access denied: role not verified' });
    }
    
    const allowed = Array.isArray(roleNames) ? roleNames : [roleNames];
    if (!allowed.includes(req.user.role.name)) {
      return res.status(403).json({ message: 'Access denied: insufficient permissions' });
    }
    next();
  };
};

// Check if user role possesses a specific permission string
const requirePermission = (permission) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(403).json({ message: 'Access denied: role not verified' });
    }
    
    const permissions = req.user.role.permissions || [];
    if (!permissions.includes(permission) && req.user.role.name !== 'Super Admin') {
      return res.status(403).json({ message: 'Access denied: missing permission ' + permission });
    }
    next();
  };
};

module.exports = {
  authenticate,
  requireRole,
  requirePermission
};

const jwt = require('jsonwebtoken');
const User = require('../models/User');

module.exports = async (req, res, next) => {
  // Get token from header
  const token = req.header('x-auth-token') || req.header('Authorization')?.replace('Bearer ', '');

  // Check if no token
  if (!token) {
    return res.status(401).json({ msg: 'No token, authorization denied' });
  }

  try {
    // Handle admin tokens
    if (token.startsWith('admin-token')) {
      req.user = {
        id: 'admin',
        role: 'admin',
        email: 'admin@sharanstudy.com'
      };
      return next();
    }

    // Handle teacher tokens
    if (token.startsWith('teacher-token')) {
      req.user = {
        id: token.replace('teacher-token-', '') || 'teacher',
        role: 'teacher',
        email: 'teacher@sharanstudy.com'
      };
      return next();
    }

    // Handle regular JWT tokens
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
    
    // Get user from database
    const user = await User.findById(decoded.user.id).select('-password');
    if (!user) {
      return res.status(401).json({ msg: 'User not found' });
    }

    req.user = {
      id: user._id,
      role: user.role || 'student',
      email: user.email
    };
    
    next();
  } catch (err) {
    console.error('Auth middleware error:', err);
    res.status(401).json({ msg: 'Token is not valid' });
  }
};

const jwt = require('jsonwebtoken');

function authGuard(req, res, next) {
  const authorizationHeader = req.get('Authorization');
  const tokenMatch = authorizationHeader?.match(/^Bearer\s+(\S+)$/);

  if (!tokenMatch) {
    return res.status(401).json({
      success: false,
      message: 'Authentication token missing',
    });
  }

  try {
    const decoded = jwt.verify(tokenMatch[1], process.env.JWT_SECRET);

    if (typeof decoded !== 'object' || !decoded.id || !decoded.role) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token',
      });
    }

    req.user = { id: decoded.id, role: decoded.role };
    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: error.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token',
    });
  }
}

module.exports = authGuard;

const jwt = require("jsonwebtoken");
const { env } = require("../config/env");
const { fail } = require("../utils/http");

function generateToken(user) {
  return jwt.sign(
    { user_id: user.id, email: user.email, role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

function authenticate(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return fail(res, 401, "NO_TOKEN", "Authentication token is required");

  try {
    req.user = jwt.verify(token, env.jwtSecret);
    return next();
  } catch (error) {
    return fail(res, 401, "INVALID_TOKEN", "Authentication token is invalid or expired");
  }
}

function authorize(roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return fail(res, 403, "FORBIDDEN", "You do not have permission to perform this action");
    }

    return next();
  };
}

module.exports = { authenticate, authorize, generateToken };

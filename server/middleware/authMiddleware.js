
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  try {
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is missing from environment variables.");

      return res.status(500).json({
        success: false,
        message: "Server authentication configuration error.",
      });
    }

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access denied. A valid authentication token is required.",
      });
    }

    const token = authHeader.slice(7).trim();

    if (!token || token.includes(" ")) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET, {
        algorithms: ["HS256"],
      });
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token.",
      });
    }

    if (
      !decoded ||
      typeof decoded.id !== "string" ||
      !/^[a-fA-F0-9]{24}$/.test(decoded.id) ||
      typeof decoded.iat !== "number"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    req.user = await User.findById(decoded.id).select(
      "+passwordChangedAt"
    );

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "User account not found.",
      });
    }

    // Reject tokens issued before the user's password was changed.
    if (
      req.user.passwordChangedAt &&
      decoded.iat < Math.floor(
        req.user.passwordChangedAt.getTime() / 1000
      )
    ) {
      return res.status(401).json({
        success: false,
        message: "Your password has changed. Please log in again.",
      });
    }

    next();
  } catch (error) {
    console.error("Authentication middleware error:", error);
    next(error);
  }
};

module.exports = protect;
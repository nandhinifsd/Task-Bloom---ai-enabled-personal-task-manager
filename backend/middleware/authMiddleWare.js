
const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  try {
    // Get token from request headers
    const authHeader = req.headers.authorization;

    // Check whether token exists
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authentication required. Please login.",
      });
    }

    // Extract token
    const token = authHeader.split(" ")[1];
    console.log("Token in middleware:",token);
    // Verify token
    const decoded = jwt.verify(
      token,
      process.env.SECRET_KEY
    );
    console.log("DecodedToken in middleWare",decoded);

    // Attach registered user's ID to request
    req.userid = decoded.userid;
    
    // Allow request to continue
    next();

  } catch (error) {
    console.log(error);
    return res.status(401).json({
      message: "Invalid or expired token. Please login again.",
    });
  }
};

module.exports = authMiddleware;

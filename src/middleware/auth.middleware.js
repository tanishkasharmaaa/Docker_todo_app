const jwt = require("jsonwebtoken");
const pool = require("../config/db");

require("dotenv").config();

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // 1️⃣ Check header
    if (!authHeader) {
      return res.status(401).json({ message: "No token provided" });
    }

    const parts = authHeader.split(" ").filter(Boolean);

    if (parts.length !== 2 || parts[0] !== "Bearer") {
      return res.status(401).json({ message: "Invalid token format" });
    }

    const token = parts[1];

    const doesBlackListTokenTableExists = await pool.query(`
      CREATE TABLE IF NOT EXISTS blacklisted_token (
        id SERIAL PRIMARY KEY,
        token VARCHAR(255) NOT NULL,
        expires_at TIMESTAMP NOT NULL
      )
    `);

    if (doesBlackListTokenTableExists) {
      console.log("Blacklisted token table created successfully");
    }


    // 2️⃣ Check if token is blacklisted
    const blacklisted = await pool.query(
      `SELECT 1 FROM blacklisted_token WHERE token = $1`,
      [token]
    );

    if (blacklisted.rows.length > 0) {
      return res.status(401).json({
        message: "Token has been revoked. Please login again.",
      });
    }

    // 3️⃣ Verify token
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_KEY);

    // 4️⃣ Optional: check if user still exists
    const userCheck = await pool.query(
      `SELECT id FROM users WHERE id = $1`,
      [decoded.id]
    );

    if (userCheck.rows.length === 0) {
      return res.status(401).json({
        message: "User not found",
      });
    }

    // 5️⃣ Attach user info
    req.id = decoded.id

    next();
  } catch (error) {
    console.log("Auth Error:", error.message);

    return res.status(401).json({
      message: "Token expired or invalid",
    });
  }
};

module.exports = authMiddleware;
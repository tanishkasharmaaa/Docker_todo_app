const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const pool = require("../config/db");
require("dotenv").config()

const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const doesTableExists = await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) NOT NULL UNIQUE,
        password VARCHAR(100) NOT NULL,
        role VARCHAR(20) NOT NULL DEFAULT 'user'
             CHECK(role in('user','admin')),
        isBlackListed BOOLEAN DEFAULT FALSE     
        )
        `);
    if (doesTableExists) {
      console.log("Users table created successfully");
    }

    const emailCheck = await pool.query(
      `
        SELECT * FROM users
        WHERE email = $1
        `,
      [email],
    );

     if (emailCheck.rows.length === 0) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    const user = emailCheck.rows[0];

    if (!emailCheck)
      return res.status(400).json({ message: "Please check your email" });

    const hashedPassword = await bcrypt.compare(password, user.password)
    
    if (!hashedPassword)
      return res.status(400).json({ message: "Please check your password" });

    const accesstoken = jwt.sign({name:user.name,email:user.email,id:user.id,role:user.role}, process.env.ACCESS_TOKEN_KEY,{algorithm:"HS256",expiresIn:"15m"})

    const refreshToken = jwt.sign({name:user.name,email:user.email,id:user.id,role:user.role}, process.env.REFRESH_TOKEN_KEY,{algorithm:"HS256",expiresIn:"7d"})

    const doesRefreshTokenTableExists = await pool.query(`
      CREATE TABLE IF NOT EXISTS refresh_tokens (
        id SERIAL PRIMARY KEY,  
        token VARCHAR(255) NOT NULL,
        userid INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userid) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    if(doesRefreshTokenTableExists){
      console.log("Refresh token table created successfully");
    }

    await pool.query(`
      INSERT INTO refresh_tokens (token, userid) VALUES ($1, $2)
      `,[refreshToken,user.id])
    
    res.cookie("refreshToken",refreshToken,{
      httpOnly:true,
      secure:false,
      samesite:"strict",
    })
    return res.status(200).json({message:"Login successful",accesstoken})

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};


const refreshTokenHandler = async (req, res) => {
  const token = req.cookies.refreshToken;  // ✅ correct way

  if (!token) {
    return res.status(401).json({ message: "No refresh token found" });
  }

  try {
    const result = await pool.query(
      `SELECT * FROM refresh_tokens WHERE token = $1`,
      [token]
    );

    if (result.rows.length === 0) {
      return res.status(403).json({ message: "Invalid refresh token" });
    }

    const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_KEY);

    const accessToken = jwt.sign(
      { id: decoded.id, name: decoded.name, email: decoded.email,role:decoded.role },
      process.env.ACCESS_TOKEN_KEY,
      { expiresIn: "1d" } // ✅ not 7d
    );

    return res.status(200).json({ accessToken });

  } catch (error) {
    return res.status(403).json({ message: "Token expired or invalid" });
  }
};

const logout = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ message: "No token provided" });
    }

    const token = authHeader.split(" ").filter(Boolean)[1];

    const decoded = jwt.decode(token);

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

    await pool.query(
      `
      INSERT INTO blacklisted_token (token, expires_at)
      VALUES ($1, TO_TIMESTAMP($2))
      `,
      [token, decoded.exp]
    );

    // delete refresh token
    const refreshToken = req.cookies.refreshToken;

    if (refreshToken) {
      await pool.query(
        `DELETE FROM refresh_tokens WHERE token = $1`,
        [refreshToken]
      );
    }

    res.clearCookie("refreshToken");

    return res.status(200).json({
      message: "Logged out successfully"
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

module.exports = { login,refreshTokenHandler,logout };

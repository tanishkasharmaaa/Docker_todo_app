const pool = require("../config/db");
const bcrypt = require("bcryptjs");
require("dotenv").config()

const createUser = async (req, res) => {
  const { name, email, password, role,key } = req.body;
  if (!name || !email || !password)
    return "Provide all the required fields name, email, password";
  if(role && role ==="admin" && key !== process.env.ADMIN_KEY){
    return res.status(403).json({ message: "Invalid admin key" });
  }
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

    const hashedPassword = await bcrypt.hash(password, 10);

    const adduser = await pool.query(
      `
        INSERT INTO users (name, email, password, role) 
        VALUES ($1, $2, $3, $4)
        RETURNING name, email, role, isBlackListed
        `,
      [name, email, hashedPassword, role||'user'],
    );

    if (!adduser)
      return res.status(400).json({ message: "Falied to create user" });
    return res.status(201).json({ message: "Users created succesfully",users:adduser.rows[0] });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getUsers = async (req, res) => {
  try {
    const users = await pool.query(`
            SELECT name, email, role, isBlackListed FROM users
            `);
    if (users.length === 0)
      return res.status(400).json({ message: "No user found" });
    res.status(200).json({ users: users.rows });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};



module.exports = { createUser, getUsers};

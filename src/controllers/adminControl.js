const pool = require("../config/db")

const getAllUsers = async(req,res) => {
    try {
        const users = await pool.query(`
           SELECT name,email,id, isblacklisted, role FROM users 
            `)
        if(users.rows.length==0)return res.status(400).json({message:"No user found"})
        return res.status(200).json({users:users.rows})        
    } catch (error) {
        console.log(error)
        return res.status(500).json({message:"Internal server error"})
    }
}

const blackListUser = async (req, res) => {
  const { id } = req.params;

  try {
    
    const result = await pool.query(
      `
      UPDATE users
      SET isblacklisted = TRUE
      WHERE id = $1
      `,
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "No user found with given id",
      });
    }

    return res.status(200).json({
      message: "User has been blacklisted",
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

const whiteListUser = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `
      UPDATE users
      SET isblacklisted = FALSE
      WHERE id = $1
      `,
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "No user found",
      });
    }

    return res.status(200).json({
      message: "User removed from blacklist",
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

const deleteUsers = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `DELETE FROM users WHERE id = $1`,
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: `User not found with id = ${id}`,
      });
    }

    return res.status(200).json({
      message: "User deleted successfully",
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

module.exports = {getAllUsers,blackListUser,whiteListUser,deleteUsers}
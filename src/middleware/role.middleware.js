const pool = require("../config/db")

const roleCheckMiddleware = async(req,res,next) => {
    let userId = req.id
    try {
        const userRole = await pool.query(`
           SELECT * FROM users
           WHERE id = $1 AND role = 'admin' 
            `,[userId])
        if(userRole.rows.length==0)return res.status(400).json({message:"Access Denied, You are not allowed to access this route"})   
        next()     
    } catch (error) {
        console.log(error)
        return res.status(500).json({message:"Internal server error"})
    }
}

module.exports = roleCheckMiddleware
const jwt = require("jsonwebtoken");
require("dotenv").config()

const generateAccessToken = (user) => {
 return jwt.sign({id:user.id,name:user.name,email:user.email}, process.env.ACCESS_TOKEN_KEY,{expiresIn:"15m"})
}

const getRefreshToken = (user) => {
    return jwt.sign({id:user.id,name:user.name,email:user.email},process.env.REFRESH_TOKEN_KEY,{expiresIn:"7d"})
}

module.exports = {generateAccessToken,getRefreshToken}
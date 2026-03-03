const express = require("express")
const {login,refreshTokenHandler,logout} = require("../controllers/login")

const loginRouter = express.Router()

loginRouter.post("/",login)
loginRouter.post("/refresh",refreshTokenHandler)
loginRouter.post("/logout", logout);

module.exports = loginRouter
const express = require("express")
const {createUser,getUsers} = require("../controllers/users")
// const authMiddleware = require("../middleware/auth.middleware")

const userRouter = express.Router()

userRouter.post("/register",createUser)
userRouter.get("/",getUsers)
// userRouter.delete("/delete-user/:id",deleteUsers)

module.exports = userRouter
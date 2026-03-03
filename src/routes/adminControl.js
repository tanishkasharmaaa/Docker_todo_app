const express = require("express");
const authMiddleware = require("../middleware/auth.middleware")
const roleCheckMiddleware = require("../middleware/role.middleware")
const {getAllUsers,deleteUsers,blackListUser,whiteListUser} = require("../controllers/adminControl")

const adminControlRouter = express.Router()

adminControlRouter.get("/users",authMiddleware,roleCheckMiddleware,getAllUsers)
adminControlRouter.patch("/blacklist/:id",authMiddleware,roleCheckMiddleware,blackListUser);
adminControlRouter.patch("/whitelist/:id",authMiddleware,roleCheckMiddleware,whiteListUser);
adminControlRouter.delete("/user/:id",authMiddleware,roleCheckMiddleware,deleteUsers)

module.exports = adminControlRouter
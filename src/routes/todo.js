const express = require("express");
const {createTodo,getTodos,updateTodo,deleteTodo} = require("../controllers/todo")
const authMiddleware = require("../middleware/auth.middleware")

const todoRouter = express.Router()

todoRouter.post("/",authMiddleware,createTodo)
todoRouter.get("/",authMiddleware,getTodos)
todoRouter.patch("/:id",authMiddleware,updateTodo)
todoRouter.delete("/:id",authMiddleware,deleteTodo)

module.exports = todoRouter
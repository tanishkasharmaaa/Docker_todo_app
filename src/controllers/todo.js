const pool = require("../config/db");

const createTodo = async (req, res) => {
  const { title, description, status } = req.body;

  if (!title || !description) {
    return res.status(400).json({
      message: "Title and description are required",
    });
  }

  try {
      const doesTableExists = await pool.query(`
        CREATE TABLE IF NOT EXISTS todos (
          id SERIAL PRIMARY KEY,
          title VARCHAR(255) NOT NULL,
          description TEXT NOT NULL,
          status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK(status in('pending','in-progress','completed')),
          userid INTEGER NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (userid) REFERENCES users(id) ON DELETE CASCADE
        )
      `);

    if (doesTableExists) {
      console.log("Todos table created successfully");
    }


    const result = await pool.query(
      `
      INSERT INTO todos (title, description, status, userid)
      VALUES ($1, $2, $3, $4)
      RETURNING *
      `,
      [title, description, status || "pending", req.id],
    );

    return res.status(201).json({
      message: "Todo created successfully",
      todo: result.rows[0],
    });
  } catch (error) {
    console.log(error);

    if (error.code === "23514") {
      return res.status(400).json({
        message: "Invalid status value",
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

const deleteTodo = async (req, res) => {
  const { id } = req.params;
  try {
    const todo = await pool.query(
      `
            DELETE FROM todos WHERE id = $1 
            `,
      [id],
    );
    res.status(200).json({ message: "Todo deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const updateTodo = async (req, res) => {
  const { id } = req.params;
  const { title, description, status } = req.body;
  try {
    const foundTodo = await pool.query(
      `
        SELECT * FROM todos WHERE id = $1 AND userid = $2
        `,
      [id, req.id],
    );
    if (!foundTodo)
      return res
        .status(400)
        .json({ message: `Todo not found with this id = ${id}` });
    const todo = await pool.query(
      `
        UPDATE todos 
        SET title = $1, description = $2, status = $3
        WHERE userid = $4 AND id = $5
        RETURNING *
        `,
      [
        title || foundTodo.rows[0].title,
        description || foundTodo.rows[0].description,
        status || foundTodo.rows[0].status,
        req.id,id
      ],
    );

    res
      .status(200)
      .json({ message: "Todo updated successfully", todo: todo.rows[0] });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getTodos = async (req, res) => {
  console.log(req.id)
  try {
    const todos = await pool.query(
      `
      SELECT * FROM todos
      WHERE userid = $1
      `,
      [req.id],
    );
    if (todos.length == 0)
      return res.status(200).json({ message: "No todos found" });
    res.status(200).json({ todos: todos.rows });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { createTodo, deleteTodo, updateTodo, getTodos };

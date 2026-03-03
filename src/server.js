const express = require('express');
const app = express();
const userRouter = require("./routes/users") 
const loginRouter = require("./routes/login")
const todoRouter = require("./routes/todo")
const adminControlRouter = require("./routes/adminControl")
const cookieParser = require("cookie-parser")
const morgan = require("morgan")
const fs = require("fs")
const path = require("path")

const port = 3000;

const accessLogStream = fs.createWriteStream(path.join(__dirname, '../access.log'), { flags: 'a' })

app.use(express.json())
app.use(
    morgan(
        'Method- :method URL- :url Status- :status ResponseTime- :response-time ms',{stream:accessLogStream}
    )
);
app.use(cookieParser())

app.get("/health",(req,res)=>{
    res.status(200).json({status:"ok"})
})

app.use("/user",userRouter)
app.use("/login",loginRouter)
app.use("/todo",todoRouter)
app.use("/admin",adminControlRouter)

app.listen(port,()=>{
    console.log(`Server is running on port ${port}`);
})

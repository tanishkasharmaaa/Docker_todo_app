const {Pool} = require('pg');
// require("dotenv").config()

const pool = new Pool({
    user:process.env.POSTGRES_USER,
    host:process.env.POSTGRES_HOST,
    database:process.env.POSTGRES_DB,
    password:process.env.POSTGRES_PASSWORD,
    // port: 5433
})
console.log(process.env.POSTGRES_HOST);
module.exports = pool;
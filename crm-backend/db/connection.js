const mysql = require("mysql2");
const connection = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "crm_db"
});
connection.getConnection((err) => {
  if(err) console.error("DB connection failed:", err);
  else console.log("DB connected successfully");
});
module.exports = connection;

const express = require("express");
const bodyParser = require("body-parser");
const { Pool } = require("pg");

const app = express();
app.use(bodyParser.json());

// PostgreSQL connection pool configuration
const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "test_db",
  password: "King@2025",
  port: 5432,
});

// Create Employee Table (Run once at startup)
const createTableQuery = `
  CREATE TABLE IF NOT EXISTS employees (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    position VARCHAR(100),
    salary NUMERIC
  );
`;

pool
  .query(createTableQuery)
  .then(() => console.log("Employee table is ready"))
  .catch((err) => console.error("Table creation error:", err));

// POST API: Create new employee
app.post("/employee", async (req, res) => {
  try {
    const { name, position, salary } = req.body;
    const result = await pool.query(
      "INSERT INTO employees (name, position, salary) VALUES ($1, $2, $3) RETURNING *",
      [name, position, salary]
    );

    res.json({
      message: "Employee added successfully",
      employee: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Error inserting employee");
  }
});

// Server start
app.listen(3000, () => {
  console.log("Server is running on port 3000");
});

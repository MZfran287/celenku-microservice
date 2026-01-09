const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const { Pool } = require("pg");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const JWT_SECRET = process.env.JWT_SECRET || "celenku_secret";

app.get("/health", (req, res) => res.json({ status: "ok", service: "user-service" }));

app.get("/init", async (req, res) => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users_profile (
        id SERIAL PRIMARY KEY,
        user_id INT UNIQUE NOT NULL,
        name VARCHAR(100) DEFAULT 'New User'
      );
    `);
    res.json({ message: "users_profile table ready" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "missing token" });

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "invalid token" });
  }
}

app.get("/users/me", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query("SELECT * FROM users_profile WHERE user_id=$1", [userId]);

    if (result.rows.length === 0) {
      const created = await pool.query(
        "INSERT INTO users_profile (user_id, name) VALUES ($1,$2) RETURNING *",
        [userId, req.user.email]
      );
      return res.json({ profile: created.rows[0] });
    }

    res.json({ profile: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`user-service running on port ${PORT}`));

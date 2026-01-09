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

app.get("/health", (req, res) => res.json({ status: "ok", service: "wallet-service" }));

app.get("/init", async (req, res) => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS wallets (
        id SERIAL PRIMARY KEY,
        user_id INT UNIQUE NOT NULL,
        balance BIGINT DEFAULT 0
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS transactions (
        id SERIAL PRIMARY KEY,
        user_id INT NOT NULL,
        type VARCHAR(20) NOT NULL,
        amount BIGINT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    res.json({ message: "wallet tables ready" });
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

app.get("/wallet/balance", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query("SELECT * FROM wallets WHERE user_id=$1", [userId]);

    if (result.rows.length === 0) {
      const created = await pool.query(
        "INSERT INTO wallets (user_id, balance) VALUES ($1, 0) RETURNING *",
        [userId]
      );
      return res.json({ wallet: created.rows[0] });
    }

    res.json({ wallet: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/wallet/topup", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const { amount } = req.body;

    if (!amount || amount <= 0) return res.status(400).json({ error: "invalid amount" });

    await pool.query(
      "INSERT INTO wallets (user_id, balance) VALUES ($1, $2) ON CONFLICT (user_id) DO UPDATE SET balance = wallets.balance + $2",
      [userId, amount]
    );

    await pool.query(
      "INSERT INTO transactions (user_id, type, amount) VALUES ($1, 'TOPUP', $2)",
      [userId, amount]
    );

    const updated = await pool.query("SELECT * FROM wallets WHERE user_id=$1", [userId]);
    res.json({ message: "topup success", wallet: updated.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => console.log(`wallet-service running on port ${PORT}`));

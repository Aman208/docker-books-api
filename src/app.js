const express = require("express");
const bookRoutes = require("./routes/bookRoutes");
const migrate = require("./db/migrations/init");

const app = express();

app.use(express.json());

app.get("/migrate", async (req, res) => {
  console.log("Migrate API call received at:", new Date().toLocaleTimeString());
  try {
    migrate();
  } catch (err) {
    res.status(503).json({
      message: "migration failed",
      app: "books-api",
      error: err.message,
    });
  }
});

// Health check — now also verifies DB connectivity
const pool = require("./db/pool");
app.get("/health", async (req, res) => {
  console.log("Health API call received at:", new Date().toLocaleTimeString());
  try {
    await pool.query("SELECT 1"); // lightweight DB ping
    res.status(200).json({
      status: "UP",
      app: "books-api",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(503).json({
      status: "DOWN",
      app: "books-api",
      database: "unreachable",
      error: err.message,
    });
  }
});

app.use("/api/books", bookRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal server error" });
});

module.exports = app;

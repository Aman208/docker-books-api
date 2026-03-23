const { Pool } = require("pg");
 
// Pool maintains multiple connections to Postgres
// Reuses them instead of opening a new connection per query
// This is critical for performance — never use single Client in a web server
const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || "mydatabase",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "",
  max: 10,                // maximum number of connections in pool
  idleTimeoutMillis: 30000,  // close idle connections after 30s
  connectionTimeoutMillis: 2000, // fail fast if can't connect within 2s
});
 
// Log when a new connection is opened (useful for debugging)
pool.on("connect", () => {
  console.log("New client connected to Postgres pool");
});
 
pool.on("error", (err) => {
  console.error("Unexpected error on idle Postgres client:", err.message);
});
 
module.exports = pool;
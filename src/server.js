const app = require("./app");

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || "0.0.0.0";

const server = app.listen(PORT, HOST, () => {
  console.log("----------------------------------------");
  console.log(`  Books API is running`);
  console.log(`  http://${HOST}:${PORT}`);
  console.log(`  Database: ${process.env.DB_HOST}:${process.env.DB_PORT}`);
  console.log(`  Environment: ${process.env.NODE_ENV || "development"}`);
  console.log("----------------------------------------");
});

// Graceful shutdown — handles SIGTERM from docker stop
process.on("SIGTERM", () => {
  console.log("SIGTERM received. Shutting down gracefully...");
  server.close(() => {
    console.log("Server closed.");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  console.log("SIGINT received. Shutting down...");
  server.close(() => process.exit(0));
});

// server.js
const app = require("./src/app");
const { getDb } = require("./src/database/db");

const PORT = process.env.PORT || 3001;

async function start() {
  try {
    console.log("🔧 Initializing database...");
    await getDb();
    console.log("✅ Database ready");

    app.listen(PORT, () => {
      console.log("");
      console.log("╔══════════════════════════════════════════╗");
      console.log("║      🏆  GameDesk API  — Running!        ║");
      console.log("╠══════════════════════════════════════════╣");
      console.log(`║  URL  :  http://localhost:${PORT}            ║`);
      console.log(`║  ENV  :  ${(process.env.NODE_ENV || "development").padEnd(32)}║`);
      console.log("╚══════════════════════════════════════════╝");
      console.log("");
      console.log("  Endpoints:");
      console.log(`  GET  http://localhost:${PORT}/health`);
      console.log(`  POST http://localhost:${PORT}/api/auth/login`);
      console.log(`  GET  http://localhost:${PORT}/api/dashboard/stats`);
      console.log(`  GET  http://localhost:${PORT}/api/matches/live`);
      console.log("");
      console.log("  Demo credentials:");
      console.log("  email   : gamedesk254@gmail.com");
      console.log("  password: password123");
      console.log("");
    });
  } catch (err) {
    console.error("❌ Failed to start server:", err);
    process.exit(1);
  }
}

start();

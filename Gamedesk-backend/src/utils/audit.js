const { v4: uuidv4 } = require("uuid");
const { getDb, run } = require("../database/db");

async function auditLog(opts) {
  try {
    const db = await getDb();
    const ip = opts.req
      ? (opts.req.headers["x-forwarded-for"] || opts.req.socket?.remoteAddress || "unknown")
      : "system";
    const ua = opts.req ? (opts.req.headers["user-agent"] || "unknown") : "system";

    run(db,
      `INSERT INTO audit_log (id, user_id, user_name, user_email, action, entity_type, entity_id, details, ip_address, user_agent)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        uuidv4(),
        opts.userId || null,
        opts.userName || null,
        opts.userEmail || null,
        opts.action,
        opts.entityType || null,
        opts.entityId || null,
        opts.details || null,
        ip,
        ua,
      ]
    );
  } catch (err) {
    console.error("[AUDIT] Failed to log action:", err.message);
  }
}

module.exports = { auditLog };
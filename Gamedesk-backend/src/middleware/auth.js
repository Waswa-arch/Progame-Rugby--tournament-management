const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { getDb, queryOne } = require("../database/db");

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "No token provided" });
    }

    const token = header.slice(7);
    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ success: false, message: "Invalid or expired token" });
    }

    const db = await getDb();

    const tokenHash = hashToken(token);
    const blacklisted = queryOne(db, "SELECT id FROM token_blacklist WHERE token_hash = ?", [tokenHash]);
    if (blacklisted) {
      return res.status(401).json({ success: false, message: "Session terminated. Please log in again.", code: "SESSION_TERMINATED" });
    }

    const user = queryOne(db,
      "SELECT id, email, name, role, is_active FROM users WHERE id = ?",
      [payload.id]
    );

    if (!user) {
      return res.status(401).json({ success: false, message: "User not found" });
    }

    if (!user.is_active) {
      return res.status(403).json({ success: false, message: "Your account has been deactivated. Contact the Super Administrator.", code: "ACCOUNT_DEACTIVATED" });
    }

    db.run("UPDATE users SET last_seen = datetime('now'), is_online = 1 WHERE id = ?", [user.id]);

    req.user = user;
    req.token = token;
    req.tokenHash = tokenHash;
    next();
  } catch (err) {
    next(err);
  }
}

function requireSuperAdmin(req, res, next) {
  if (req.user?.role !== "super_admin") {
    return res.status(403).json({ success: false, message: "Super Admin access required" });
  }
  next();
}

module.exports = { authenticate, requireSuperAdmin, hashToken };
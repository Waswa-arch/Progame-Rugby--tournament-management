const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");
const { getDb, run, queryOne } = require("../database/db");
const { authenticate, hashToken } = require("../middleware/auth");
const { auditLog } = require("../utils/audit");

const MAX_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 5;

const makeToken = (user) =>
  jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );

router.post("/login",
  [
    body("email").isEmail().normalizeEmail(),
    body("password").notEmpty(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty())
        return res.status(422).json({ success: false, errors: errors.array() });

      const { email, password } = req.body;
      const db = await getDb();
      const user = queryOne(db, "SELECT * FROM users WHERE email = ?", [email]);

      if (!user) {
        await auditLog({ action: "LOGIN_FAILED", userEmail: email, details: "Email not found", req });
        return res.status(401).json({ success: false, message: "Invalid email or password" });
      }

      if (!user.is_active) {
        await auditLog({ userId: user.id, userName: user.name, userEmail: user.email, action: "LOGIN_BLOCKED_DEACTIVATED", details: "Account is deactivated", req });
        return res.status(403).json({ success: false, message: "Your account has been deactivated. Contact the Super Administrator.", code: "ACCOUNT_DEACTIVATED" });
      }

      if (user.locked_until) {
        const lockedUntil = new Date(user.locked_until);
        const now = new Date();
        if (now < lockedUntil) {
          const secondsLeft = Math.ceil((lockedUntil - now) / 1000);
          const minutesLeft = Math.ceil(secondsLeft / 60);
          await auditLog({ userId: user.id, userName: user.name, userEmail: user.email, action: "LOGIN_BLOCKED_LOCKED", details: `Account locked. ${secondsLeft}s remaining`, req });
          return res.status(429).json({
            success: false,
            message: `Account locked due to too many failed attempts. Try again in ${minutesLeft} minute${minutesLeft !== 1 ? "s" : ""}.`,
            code: "ACCOUNT_LOCKED",
            locked_until: user.locked_until,
            seconds_remaining: secondsLeft,
          });
        } else {
          run(db, "UPDATE users SET login_attempts = 0, locked_until = NULL WHERE id = ?", [user.id]);
        }
      }

      if (!bcrypt.compareSync(password, user.password)) {
        const newAttempts = (user.login_attempts || 0) + 1;
        const remaining = MAX_ATTEMPTS - newAttempts;

        if (newAttempts >= MAX_ATTEMPTS) {
          const lockUntil = new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000).toISOString();
          run(db, "UPDATE users SET login_attempts = ?, locked_until = ? WHERE id = ?",
            [newAttempts, lockUntil, user.id]);
          await auditLog({ userId: user.id, userName: user.name, userEmail: user.email, action: "ACCOUNT_LOCKED", details: `Locked for ${LOCKOUT_MINUTES} mins after ${MAX_ATTEMPTS} failed attempts`, req });
          return res.status(429).json({
            success: false,
            message: `Too many failed attempts. Account locked for ${LOCKOUT_MINUTES} minutes.`,
            code: "ACCOUNT_LOCKED",
            locked_until: lockUntil,
            seconds_remaining: LOCKOUT_MINUTES * 60,
          });
        } else {
          run(db, "UPDATE users SET login_attempts = ? WHERE id = ?", [newAttempts, user.id]);
          await auditLog({ userId: user.id, userName: user.name, userEmail: user.email, action: "LOGIN_FAILED", details: `Wrong password. Attempt ${newAttempts}/${MAX_ATTEMPTS}`, req });
          return res.status(401).json({
            success: false,
            message: `Invalid email or password. ${remaining} attempt${remaining !== 1 ? "s" : ""} remaining.`,
            attempts_remaining: remaining,
          });
        }
      }

      run(db,
        "UPDATE users SET login_attempts = 0, locked_until = NULL, last_login = datetime('now'), is_online = 1, last_seen = datetime('now') WHERE id = ?",
        [user.id]
      );

      const token = makeToken(user);
      const { password: _, ...safeUser } = user;

      await auditLog({ userId: user.id, userName: user.name, userEmail: user.email, action: "LOGIN_SUCCESS", entityType: "user", entityId: user.id, details: `Logged in successfully. Role: ${user.role}`, req });

      res.json({ success: true, data: { user: safeUser, token } });
    } catch (err) { next(err); }
  }
);

router.post("/logout", authenticate, async (req, res, next) => {
  try {
    const db = await getDb();
    const { v4: uuidv4 } = require("uuid");

    run(db,
      `INSERT INTO token_blacklist (id, user_id, token_hash, reason) VALUES (?, ?, ?, ?)`,
      [uuidv4(), req.user.id, req.tokenHash, "user_logout"]
    );

    run(db, "UPDATE users SET is_online = 0 WHERE id = ?", [req.user.id]);

    await auditLog({ userId: req.user.id, userName: req.user.name, userEmail: req.user.email, action: "LOGOUT", entityType: "user", entityId: req.user.id, details: "User logged out", req });

    res.json({ success: true, message: "Logged out successfully" });
  } catch (err) { next(err); }
});

router.get("/me", authenticate, async (req, res, next) => {
  try {
    const db = await getDb();
    const user = queryOne(db,
      "SELECT id, email, name, phone, role, is_active, last_login, last_seen, is_online, created_at FROM users WHERE id = ?",
      [req.user.id]
    );
    res.json({ success: true, data: user });
  } catch (err) { next(err); }
});

module.exports = router;
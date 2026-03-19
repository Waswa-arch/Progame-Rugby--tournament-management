const router = require("express").Router();
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
const { body, validationResult } = require("express-validator");
const { getDb, run, query, queryOne } = require("../database/db");
const { authenticate, requireSuperAdmin } = require("../middleware/auth");
const { auditLog } = require("../utils/audit");

router.use(authenticate);

router.get("/admins", requireSuperAdmin, async (req, res, next) => {
  try {
    const db = await getDb();
    const admins = query(db,
      `SELECT id, email, name, phone, role, is_active, is_online,
              last_login, last_seen, login_attempts, locked_until,
              created_at, created_by, team_id
       FROM users ORDER BY role DESC, created_at DESC`
    );
    const enriched = admins.map(a => {
      const creator = a.created_by ? queryOne(db, "SELECT name FROM users WHERE id = ?", [a.created_by]) : null;
      const team = a.team_id ? queryOne(db, "SELECT name FROM teams WHERE id = ?", [a.team_id]) : null;
      return { ...a, created_by_name: creator?.name || "System", team_name: team?.name || null };
    });
    res.json({ success: true, data: enriched });
  } catch (err) { next(err); }
});

router.post("/admins",
  [
    body("email").isEmail().normalizeEmail(),
    body("password").isLength({ min: 6 }),
    body("name").trim().notEmpty(),
    body("role").notEmpty(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty())
        return res.status(422).json({ success: false, errors: errors.array() });

      const { email, password, name, phone, role, team_id } = req.body;
      const db = await getDb();

      const allowedRoles = req.user.role === "super_admin"
        ? ["admin", "super_admin", "team_manager"]
        : ["team_manager"];

      if (!allowedRoles.includes(role)) {
        return res.status(403).json({
          success: false,
          message: req.user.role === "admin"
            ? "Admins can only create Team Manager accounts"
            : "Invalid role"
        });
      }

      const existing = queryOne(db, "SELECT id FROM users WHERE email = ?", [email]);
      if (existing)
        return res.status(409).json({ success: false, message: "Email already registered" });

      if (role === "team_manager" && !team_id) {
        return res.status(422).json({ success: false, message: "Team Manager must be linked to a team" });
      }

      if (team_id) {
        const team = queryOne(db, "SELECT id FROM teams WHERE id = ?", [team_id]);
        if (!team) return res.status(404).json({ success: false, message: "Team not found" });
      }

      const id = uuidv4();
      run(db,
        `INSERT INTO users (id, email, password, name, phone, role, is_active, created_by, team_id)
         VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`,
        [id, email, bcrypt.hashSync(password, 10), name, phone || null, role, req.user.id, team_id || null]
      );

      const newUser = queryOne(db, "SELECT id, email, name, phone, role, is_active, created_at, team_id FROM users WHERE id = ?", [id]);

      await auditLog({
        userId: req.user.id, userName: req.user.name, userEmail: req.user.email,
        action: "CREATE_USER", entityType: "user", entityId: id,
        details: `Created ${role} account: ${email}`, req
      });

      res.status(201).json({ success: true, message: `${role} account created`, data: newUser });
    } catch (err) { next(err); }
  }
);

router.use(requireSuperAdmin);

router.put("/admins/:id/activate", async (req, res, next) => {
  try {
    const db = await getDb();
    const target = queryOne(db, "SELECT * FROM users WHERE id = ?", [req.params.id]);
    if (!target) return res.status(404).json({ success: false, message: "User not found" });
    if (target.id === req.user.id) return res.status(400).json({ success: false, message: "Cannot modify your own account" });
    run(db, "UPDATE users SET is_active = 1, updated_at = datetime('now') WHERE id = ?", [req.params.id]);
    await auditLog({ userId: req.user.id, userName: req.user.name, userEmail: req.user.email, action: "ACTIVATE_ADMIN", entityType: "user", entityId: req.params.id, details: `Activated: ${target.email}`, req });
    res.json({ success: true, message: `${target.name} activated` });
  } catch (err) { next(err); }
});

router.put("/admins/:id/deactivate", async (req, res, next) => {
  try {
    const db = await getDb();
    const target = queryOne(db, "SELECT * FROM users WHERE id = ?", [req.params.id]);
    if (!target) return res.status(404).json({ success: false, message: "User not found" });
    if (target.id === req.user.id) return res.status(400).json({ success: false, message: "Cannot deactivate your own account" });
    run(db, "UPDATE users SET is_active = 0, is_online = 0, updated_at = datetime('now') WHERE id = ?", [req.params.id]);
    run(db, `INSERT INTO token_blacklist (id, user_id, token_hash, reason) VALUES (?, ?, ?, ?)`,
      [uuidv4(), req.params.id, "ALL_TOKENS_" + req.params.id, "admin_deactivated"]);
    await auditLog({ userId: req.user.id, userName: req.user.name, userEmail: req.user.email, action: "DEACTIVATE_ADMIN", entityType: "user", entityId: req.params.id, details: `Deactivated: ${target.email}`, req });
    res.json({ success: true, message: `${target.name} deactivated and session terminated` });
  } catch (err) { next(err); }
});

router.put("/admins/:id/role", async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!["admin", "super_admin", "team_manager"].includes(role))
      return res.status(422).json({ success: false, message: "Invalid role" });
    const db = await getDb();
    const target = queryOne(db, "SELECT * FROM users WHERE id = ?", [req.params.id]);
    if (!target) return res.status(404).json({ success: false, message: "User not found" });
    if (target.id === req.user.id) return res.status(400).json({ success: false, message: "Cannot change your own role" });
    run(db, "UPDATE users SET role = ?, updated_at = datetime('now') WHERE id = ?", [role, req.params.id]);
    await auditLog({ userId: req.user.id, userName: req.user.name, userEmail: req.user.email, action: "CHANGE_ROLE", entityType: "user", entityId: req.params.id, details: `Changed ${target.email} from ${target.role} to ${role}`, req });
    res.json({ success: true, message: `${target.name} role updated to ${role}` });
  } catch (err) { next(err); }
});

router.put("/admins/:id/reset-password",
  [body("newPassword").isLength({ min: 6 })],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(422).json({ success: false, errors: errors.array() });
      const { newPassword } = req.body;
      const db = await getDb();
      const target = queryOne(db, "SELECT * FROM users WHERE id = ?", [req.params.id]);
      if (!target) return res.status(404).json({ success: false, message: "User not found" });
      run(db, "UPDATE users SET password = ?, login_attempts = 0, locked_until = NULL, updated_at = datetime('now') WHERE id = ?",
        [bcrypt.hashSync(newPassword, 10), req.params.id]);
      await auditLog({ userId: req.user.id, userName: req.user.name, userEmail: req.user.email, action: "RESET_PASSWORD", entityType: "user", entityId: req.params.id, details: `Reset password for: ${target.email}`, req });
      res.json({ success: true, message: `Password reset for ${target.name}. Deliver verbally.` });
    } catch (err) { next(err); }
  }
);

router.put("/admins/:id/unlock", async (req, res, next) => {
  try {
    const db = await getDb();
    const target = queryOne(db, "SELECT * FROM users WHERE id = ?", [req.params.id]);
    if (!target) return res.status(404).json({ success: false, message: "User not found" });
    run(db, "UPDATE users SET login_attempts = 0, locked_until = NULL WHERE id = ?", [req.params.id]);
    await auditLog({ userId: req.user.id, userName: req.user.name, userEmail: req.user.email, action: "UNLOCK_ACCOUNT", entityType: "user", entityId: req.params.id, details: `Unlocked: ${target.email}`, req });
    res.json({ success: true, message: `${target.name} unlocked` });
  } catch (err) { next(err); }
});

router.delete("/admins/:id", async (req, res, next) => {
  try {
    const db = await getDb();
    const target = queryOne(db, "SELECT * FROM users WHERE id = ?", [req.params.id]);
    if (!target) return res.status(404).json({ success: false, message: "User not found" });
    if (target.id === req.user.id) return res.status(400).json({ success: false, message: "Cannot delete your own account" });
    run(db, "DELETE FROM users WHERE id = ?", [req.params.id]);
    await auditLog({ userId: req.user.id, userName: req.user.name, userEmail: req.user.email, action: "DELETE_USER", entityType: "user", entityId: req.params.id, details: `Deleted: ${target.email}`, req });
    res.json({ success: true, message: `${target.name} deleted` });
  } catch (err) { next(err); }
});

router.get("/audit-log", async (req, res, next) => {
  try {
    const { user_id, action, from, to, page = 1, limit = 50 } = req.query;
    const db = await getDb();
    let where = "WHERE 1=1";
    const params = [];
    if (user_id) { where += " AND user_id = ?"; params.push(user_id); }
    if (action)  { where += " AND action LIKE ?"; params.push(`%${action}%`); }
    if (from)    { where += " AND created_at >= ?"; params.push(from); }
    if (to)      { where += " AND created_at <= ?"; params.push(to); }
    const total = queryOne(db, `SELECT COUNT(*) as c FROM audit_log ${where}`, [...params]);
    params.push(Number(limit), (Number(page) - 1) * Number(limit));
    const logs = query(db, `SELECT * FROM audit_log ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`, params);
    res.json({ success: true, data: logs, meta: { total: total.c, page: Number(page), limit: Number(limit) } });
  } catch (err) { next(err); }
});

router.get("/online", async (req, res, next) => {
  try {
    const db = await getDb();
    const online = query(db,
      `SELECT id, email, name, role, last_seen, last_login FROM users
       WHERE is_online = 1 AND last_seen >= datetime('now', '-5 minutes')
       ORDER BY last_seen DESC`
    );
    res.json({ success: true, data: online, count: online.length });
  } catch (err) { next(err); }
});

module.exports = router;
// src/routes/officials.js
const router = require("express").Router();
const { v4: uuidv4 } = require("uuid");
const { body, validationResult } = require("express-validator");
const { getDb, run, query, queryOne } = require("../database/db");
const { authenticate } = require("../middleware/auth");

router.get("/", authenticate, async (req, res, next) => {
  try {
    const { sport, status, page = 1, limit = 20 } = req.query;
    const db = await getDb();
    let sql = "SELECT * FROM officials WHERE user_id = ?";
    const params = [req.user.id];
    if (sport) { sql += " AND sport = ?"; params.push(sport); }
    if (status) { sql += " AND status = ?"; params.push(status); }
    sql += " ORDER BY name ASC LIMIT ? OFFSET ?";
    params.push(Number(limit), (Number(page) - 1) * Number(limit));
    const officials = query(db, sql, params);
    const total = queryOne(db, "SELECT COUNT(*) as c FROM officials WHERE user_id = ?", [req.user.id]);
    res.json({ success: true, data: officials, meta: { total: total.c } });
  } catch (err) { next(err); }
});

router.post("/",
  authenticate,
  [body("name").trim().notEmpty()],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(422).json({ success: false, errors: errors.array() });
      const { name, role, sport, badge_level, phone, email } = req.body;
      const id = uuidv4();
      const db = await getDb();
      run(db,
        `INSERT INTO officials (id, user_id, name, role, sport, badge_level, phone, email)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, req.user.id, name, role||"referee", sport||null, badge_level||"national", phone||null, email||null]
      );
      const official = queryOne(db, "SELECT * FROM officials WHERE id = ?", [id]);
      res.status(201).json({ success: true, data: official });
    } catch (err) { next(err); }
  }
);

router.get("/:id", authenticate, async (req, res, next) => {
  try {
    const db = await getDb();
    const official = queryOne(db, "SELECT * FROM officials WHERE id = ? AND user_id = ?", [req.params.id, req.user.id]);
    if (!official) return res.status(404).json({ success: false, message: "Official not found" });
    res.json({ success: true, data: official });
  } catch (err) { next(err); }
});

router.put("/:id", authenticate, async (req, res, next) => {
  try {
    const { name, role, sport, badge_level, phone, email, status, rating } = req.body;
    const db = await getDb();
    const official = queryOne(db, "SELECT id FROM officials WHERE id = ? AND user_id = ?", [req.params.id, req.user.id]);
    if (!official) return res.status(404).json({ success: false, message: "Official not found" });
    run(db,
      `UPDATE officials SET name=COALESCE(?,name), role=COALESCE(?,role), sport=COALESCE(?,sport),
       badge_level=COALESCE(?,badge_level), phone=COALESCE(?,phone), email=COALESCE(?,email),
       status=COALESCE(?,status), rating=COALESCE(?,rating) WHERE id=?`,
      [name||null,role||null,sport||null,badge_level||null,phone||null,email||null,status||null,rating??null,req.params.id]
    );
    res.json({ success: true, data: queryOne(db, "SELECT * FROM officials WHERE id = ?", [req.params.id]) });
  } catch (err) { next(err); }
});

router.delete("/:id", authenticate, async (req, res, next) => {
  try {
    const db = await getDb();
    const official = queryOne(db, "SELECT id FROM officials WHERE id = ? AND user_id = ?", [req.params.id, req.user.id]);
    if (!official) return res.status(404).json({ success: false, message: "Official not found" });
    run(db, "DELETE FROM officials WHERE id = ?", [req.params.id]);
    res.json({ success: true, message: "Official removed" });
  } catch (err) { next(err); }
});

module.exports = router;

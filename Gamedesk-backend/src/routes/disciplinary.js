// src/routes/disciplinary.js
const router = require("express").Router();
const { v4: uuidv4 } = require("uuid");
const { body, validationResult } = require("express-validator");
const { getDb, run, query, queryOne } = require("../database/db");
const { authenticate } = require("../middleware/auth");

router.get("/", authenticate, async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const db = await getDb();
    let sql = `
      SELECT d.*, p.name as player_name, t.name as team_name, m.match_number
      FROM disciplinary d
      LEFT JOIN players p ON d.player_id = p.id
      LEFT JOIN teams t ON d.team_id = t.id
      LEFT JOIN matches m ON d.match_id = m.id
      WHERE d.user_id = ?`;
    const params = [req.user.id];
    if (status) { sql += " AND d.status = ?"; params.push(status); }
    sql += " ORDER BY d.created_at DESC LIMIT ? OFFSET ?";
    params.push(Number(limit), (Number(page) - 1) * Number(limit));
    const records = query(db, sql, params);
    const total = queryOne(db, "SELECT COUNT(*) as c FROM disciplinary WHERE user_id = ?", [req.user.id]);
    res.json({ success: true, data: records, meta: { total: total.c } });
  } catch (err) { next(err); }
});

router.post("/",
  authenticate,
  [body("type").notEmpty().withMessage("Incident type required")],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(422).json({ success: false, errors: errors.array() });
      const { match_id, player_id, team_id, type, description, sanction, suspension_games, hearing_date } = req.body;
      const id = uuidv4();
      const db = await getDb();
      run(db,
        `INSERT INTO disciplinary (id, user_id, match_id, player_id, team_id, type, description, sanction, suspension_games, hearing_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, req.user.id, match_id||null, player_id||null, team_id||null, type, description||null, sanction||null, suspension_games||0, hearing_date||null]
      );
      const record = queryOne(db, "SELECT * FROM disciplinary WHERE id = ?", [id]);
      res.status(201).json({ success: true, data: record });
    } catch (err) { next(err); }
  }
);

router.put("/:id/resolve", authenticate, async (req, res, next) => {
  try {
    const { sanction, suspension_games, notes } = req.body;
    const db = await getDb();
    const record = queryOne(db, "SELECT id FROM disciplinary WHERE id = ? AND user_id = ?", [req.params.id, req.user.id]);
    if (!record) return res.status(404).json({ success: false, message: "Record not found" });
    run(db,
      `UPDATE disciplinary SET status='resolved', sanction=COALESCE(?,sanction),
       suspension_games=COALESCE(?,suspension_games), resolved_at=datetime('now') WHERE id=?`,
      [sanction||null, suspension_games??null, req.params.id]
    );
    res.json({ success: true, data: queryOne(db, "SELECT * FROM disciplinary WHERE id = ?", [req.params.id]) });
  } catch (err) { next(err); }
});

router.delete("/:id", authenticate, async (req, res, next) => {
  try {
    const db = await getDb();
    const record = queryOne(db, "SELECT id FROM disciplinary WHERE id = ? AND user_id = ?", [req.params.id, req.user.id]);
    if (!record) return res.status(404).json({ success: false, message: "Record not found" });
    run(db, "DELETE FROM disciplinary WHERE id = ?", [req.params.id]);
    res.json({ success: true, message: "Record deleted" });
  } catch (err) { next(err); }
});

module.exports = router;

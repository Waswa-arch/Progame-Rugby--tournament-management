// src/routes/matches.js
const router = require("express").Router();
const { v4: uuidv4 } = require("uuid");
const { body, validationResult } = require("express-validator");
const { getDb, run, query, queryOne } = require("../database/db");
const { authenticate } = require("../middleware/auth");

const ENRICHED_SQL = `
  SELECT m.*,
    ht.name as home_team_name,
    at.name as away_team_name,
    t.name  as tournament_name,
    t.sport as tournament_sport
  FROM matches m
  JOIN teams ht ON m.home_team_id = ht.id
  JOIN teams at ON m.away_team_id = at.id
  LEFT JOIN tournaments t ON m.tournament_id = t.id
`;

// ── GET /matches ───────────────────────────────────────────────────────────────
router.get("/", authenticate, async (req, res, next) => {
  try {
    const { tournament_id, status, sport, page = 1, limit = 20 } = req.query;
    const db = await getDb();

    let where = "WHERE t.user_id = ?";
    const params = [req.user.id];
    if (tournament_id) { where += " AND m.tournament_id = ?"; params.push(tournament_id); }
    if (status) { where += " AND m.status = ?"; params.push(status); }
    if (sport) { where += " AND m.sport = ?"; params.push(sport); }

    const countSql = `SELECT COUNT(*) as c FROM matches m LEFT JOIN tournaments t ON m.tournament_id = t.id ${where}`;
    const totalRow = queryOne(db, countSql, params);

    const sql = `${ENRICHED_SQL} ${where} ORDER BY m.scheduled_at ASC LIMIT ? OFFSET ?`;
    params.push(Number(limit), (Number(page) - 1) * Number(limit));
    const matches = query(db, sql, params);

    res.json({ success: true, data: matches, meta: { total: totalRow.c, page: Number(page), limit: Number(limit) } });
  } catch (err) { next(err); }
});

// ── GET /matches/live ──────────────────────────────────────────────────────────
// Public endpoint — no auth required
router.get("/live", async (req, res, next) => {
  try {
    const { sport } = req.query;
    const db = await getDb();
    let where = "WHERE m.status IN ('live', 'scheduled')";
    const params = [];
    if (sport && sport !== "All Sports") { where += " AND m.sport = ?"; params.push(sport); }
    const matches = query(db, `${ENRICHED_SQL} ${where} ORDER BY m.scheduled_at ASC LIMIT 50`, params);
    res.json({ success: true, data: matches });
  } catch (err) { next(err); }
});

// ── POST /matches ──────────────────────────────────────────────────────────────
router.post("/",
  authenticate,
  [
    body("tournament_id").notEmpty(),
    body("home_team_id").notEmpty(),
    body("away_team_id").notEmpty(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(422).json({ success: false, errors: errors.array() });

      const { tournament_id, home_team_id, away_team_id, venue, scheduled_at, sport, round, match_number, referee, notes } = req.body;
      const db = await getDb();

      // Verify tournament ownership
      const t = queryOne(db, "SELECT id, sport FROM tournaments WHERE id = ? AND user_id = ?", [tournament_id, req.user.id]);
      if (!t) return res.status(403).json({ success: false, message: "Tournament not found" });
      if (home_team_id === away_team_id) return res.status(422).json({ success: false, message: "Teams must be different" });

      const id = uuidv4();
      run(db,
        `INSERT INTO matches (id, tournament_id, home_team_id, away_team_id, venue, scheduled_at, sport, round, match_number, referee, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, tournament_id, home_team_id, away_team_id, venue||null, scheduled_at||null,
         sport || t.sport, round||null, match_number||null, referee||null, notes||null]
      );

      const match = queryOne(db, `${ENRICHED_SQL} WHERE m.id = ?`, [id]);
      res.status(201).json({ success: true, message: "Match scheduled", data: match });
    } catch (err) { next(err); }
  }
);

// ── GET /matches/:id ───────────────────────────────────────────────────────────
router.get("/:id", authenticate, async (req, res, next) => {
  try {
    const db = await getDb();
    const match = queryOne(db, `${ENRICHED_SQL} WHERE m.id = ?`, [req.params.id]);
    if (!match) return res.status(404).json({ success: false, message: "Match not found" });
    res.json({ success: true, data: match });
  } catch (err) { next(err); }
});

// ── PUT /matches/:id ───────────────────────────────────────────────────────────
router.put("/:id", authenticate, async (req, res, next) => {
  try {
    const db = await getDb();
    const match = queryOne(db,
      "SELECT m.id FROM matches m JOIN tournaments t ON m.tournament_id = t.id WHERE m.id = ? AND t.user_id = ?",
      [req.params.id, req.user.id]
    );
    if (!match) return res.status(404).json({ success: false, message: "Match not found" });

    const { venue, scheduled_at, status, home_score, away_score, referee, notes, round } = req.body;
    run(db,
      `UPDATE matches SET
        venue = COALESCE(?, venue), scheduled_at = COALESCE(?, scheduled_at),
        status = COALESCE(?, status), home_score = COALESCE(?, home_score),
        away_score = COALESCE(?, away_score), referee = COALESCE(?, referee),
        notes = COALESCE(?, notes), round = COALESCE(?, round),
        updated_at = datetime('now')
       WHERE id = ?`,
      [venue||null, scheduled_at||null, status||null, home_score??null, away_score??null,
       referee||null, notes||null, round||null, req.params.id]
    );

    const updated = queryOne(db, `${ENRICHED_SQL} WHERE m.id = ?`, [req.params.id]);
    res.json({ success: true, message: "Match updated", data: updated });
  } catch (err) { next(err); }
});

// ── POST /matches/:id/score ────────────────────────────────────────────────────
// Quick score update endpoint
router.post("/:id/score", authenticate, async (req, res, next) => {
  try {
    const { home_score, away_score } = req.body;
    if (home_score == null || away_score == null) {
      return res.status(422).json({ success: false, message: "home_score and away_score required" });
    }
    const db = await getDb();
    const match = queryOne(db,
      "SELECT m.id FROM matches m JOIN tournaments t ON m.tournament_id = t.id WHERE m.id = ? AND t.user_id = ?",
      [req.params.id, req.user.id]
    );
    if (!match) return res.status(404).json({ success: false, message: "Match not found" });

    run(db,
      "UPDATE matches SET home_score = ?, away_score = ?, status = 'live', updated_at = datetime('now') WHERE id = ?",
      [Number(home_score), Number(away_score), req.params.id]
    );

    const updated = queryOne(db, `${ENRICHED_SQL} WHERE m.id = ?`, [req.params.id]);
    res.json({ success: true, message: "Score updated", data: updated });
  } catch (err) { next(err); }
});

// ── DELETE /matches/:id ────────────────────────────────────────────────────────
router.delete("/:id", authenticate, async (req, res, next) => {
  try {
    const db = await getDb();
    const match = queryOne(db,
      "SELECT m.id FROM matches m JOIN tournaments t ON m.tournament_id = t.id WHERE m.id = ? AND t.user_id = ?",
      [req.params.id, req.user.id]
    );
    if (!match) return res.status(404).json({ success: false, message: "Match not found" });

    run(db, "DELETE FROM matches WHERE id = ?", [req.params.id]);
    res.json({ success: true, message: "Match deleted" });
  } catch (err) { next(err); }
});

module.exports = router;

// src/routes/tournaments.js
const router = require("express").Router();
const { v4: uuidv4 } = require("uuid");
const { body, validationResult } = require("express-validator");
const { getDb, run, query, queryOne } = require("../database/db");
const { authenticate } = require("../middleware/auth");

const VALID_SPORTS = ["Football", "Basketball", "Rugby", "Athletics"];
const VALID_FORMATS = ["league", "knockout", "group+knockout", "round-robin"];
const VALID_STATUSES = ["draft", "registration", "active", "completed", "cancelled"];

// ── GET /tournaments ───────────────────────────────────────────────────────────
router.get("/", authenticate, async (req, res, next) => {
  try {
    const { sport, status, page = 1, limit = 20 } = req.query;
    const db = await getDb();

    let sql = "SELECT * FROM tournaments WHERE user_id = ?";
    const params = [req.user.id];
    if (sport) { sql += " AND sport = ?"; params.push(sport); }
    if (status) { sql += " AND status = ?"; params.push(status); }
    sql += " ORDER BY created_at DESC LIMIT ? OFFSET ?";
    params.push(Number(limit), (Number(page) - 1) * Number(limit));

    const tournaments = query(db, sql, params);

    // Attach team/match counts
    const enriched = tournaments.map((t) => {
      const teamCount = queryOne(db, "SELECT COUNT(*) as c FROM teams WHERE tournament_id = ?", [t.id])?.c || 0;
      const matchCount = queryOne(db, "SELECT COUNT(*) as c FROM matches WHERE tournament_id = ?", [t.id])?.c || 0;
      return { ...t, team_count: teamCount, match_count: matchCount };
    });

    const totalRow = queryOne(db, "SELECT COUNT(*) as c FROM tournaments WHERE user_id = ?", [req.user.id]);
    res.json({ success: true, data: enriched, meta: { total: totalRow.c, page: Number(page), limit: Number(limit) } });
  } catch (err) { next(err); }
});

// ── POST /tournaments ──────────────────────────────────────────────────────────
router.post("/",
  authenticate,
  [
    body("name").trim().notEmpty().withMessage("Name required"),
    body("sport").isIn(VALID_SPORTS).withMessage(`Sport must be one of: ${VALID_SPORTS.join(", ")}`),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(422).json({ success: false, errors: errors.array() });

      const { name, sport, format, start_date, end_date, location, description, max_teams, prize_pool } = req.body;
      const id = uuidv4();
      const db = await getDb();

      run(db,
        `INSERT INTO tournaments (id, user_id, name, sport, format, start_date, end_date, location, description, max_teams, prize_pool)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, req.user.id, name, sport, format || "league", start_date || null, end_date || null,
         location || null, description || null, max_teams || 16, prize_pool || 0]
      );

      const tournament = queryOne(db, "SELECT * FROM tournaments WHERE id = ?", [id]);
      res.status(201).json({ success: true, message: "Tournament created", data: tournament });
    } catch (err) { next(err); }
  }
);

// ── GET /tournaments/:id ───────────────────────────────────────────────────────
router.get("/:id", authenticate, async (req, res, next) => {
  try {
    const db = await getDb();
    const tournament = queryOne(db, "SELECT * FROM tournaments WHERE id = ? AND user_id = ?", [req.params.id, req.user.id]);
    if (!tournament) return res.status(404).json({ success: false, message: "Tournament not found" });

    const teams = query(db, "SELECT * FROM teams WHERE tournament_id = ?", [req.params.id]);
    const matches = query(db,
      `SELECT m.*, ht.name as home_team_name, at.name as away_team_name
       FROM matches m
       JOIN teams ht ON m.home_team_id = ht.id
       JOIN teams at ON m.away_team_id = at.id
       WHERE m.tournament_id = ? ORDER BY m.match_number`,
      [req.params.id]
    );

    res.json({ success: true, data: { ...tournament, teams, matches } });
  } catch (err) { next(err); }
});

// ── PUT /tournaments/:id ───────────────────────────────────────────────────────
router.put("/:id", authenticate, async (req, res, next) => {
  try {
    const db = await getDb();
    const t = queryOne(db, "SELECT id FROM tournaments WHERE id = ? AND user_id = ?", [req.params.id, req.user.id]);
    if (!t) return res.status(404).json({ success: false, message: "Tournament not found" });

    const { name, sport, format, status, start_date, end_date, location, description, max_teams, prize_pool } = req.body;
    if (status && !VALID_STATUSES.includes(status))
      return res.status(422).json({ success: false, message: `Invalid status` });

    run(db,
      `UPDATE tournaments SET
        name = COALESCE(?, name), sport = COALESCE(?, sport), format = COALESCE(?, format),
        status = COALESCE(?, status), start_date = COALESCE(?, start_date), end_date = COALESCE(?, end_date),
        location = COALESCE(?, location), description = COALESCE(?, description),
        max_teams = COALESCE(?, max_teams), prize_pool = COALESCE(?, prize_pool),
        updated_at = datetime('now')
       WHERE id = ?`,
      [name||null, sport||null, format||null, status||null, start_date||null, end_date||null,
       location||null, description||null, max_teams||null, prize_pool||null, req.params.id]
    );

    const updated = queryOne(db, "SELECT * FROM tournaments WHERE id = ?", [req.params.id]);
    res.json({ success: true, message: "Tournament updated", data: updated });
  } catch (err) { next(err); }
});

// ── DELETE /tournaments/:id ────────────────────────────────────────────────────
router.delete("/:id", authenticate, async (req, res, next) => {
  try {
    const db = await getDb();
    const t = queryOne(db, "SELECT id FROM tournaments WHERE id = ? AND user_id = ?", [req.params.id, req.user.id]);
    if (!t) return res.status(404).json({ success: false, message: "Tournament not found" });

    run(db, "DELETE FROM tournaments WHERE id = ?", [req.params.id]);
    res.json({ success: true, message: "Tournament deleted" });
  } catch (err) { next(err); }
});

// ── GET /tournaments/:id/standings ─────────────────────────────────────────────
router.get("/:id/standings", authenticate, async (req, res, next) => {
  try {
    const db = await getDb();
    const teams = query(db, "SELECT * FROM teams WHERE tournament_id = ?", [req.params.id]);

    const standings = teams.map((team) => {
      const played = query(db,
        `SELECT * FROM matches WHERE tournament_id = ? AND status = 'completed'
         AND (home_team_id = ? OR away_team_id = ?)`,
        [req.params.id, team.id, team.id]
      );
      let wins = 0, draws = 0, losses = 0, gf = 0, ga = 0;
      for (const m of played) {
        const isHome = m.home_team_id === team.id;
        const scored = isHome ? m.home_score : m.away_score;
        const conceded = isHome ? m.away_score : m.home_score;
        gf += scored; ga += conceded;
        if (scored > conceded) wins++;
        else if (scored === conceded) draws++;
        else losses++;
      }
      return { team_id: team.id, team_name: team.name, played: played.length, wins, draws, losses, gf, ga, gd: gf - ga, points: wins * 3 + draws };
    });

    standings.sort((a, b) => b.points - a.points || b.gd - a.gd || b.gf - a.gf);
    res.json({ success: true, data: standings });
  } catch (err) { next(err); }
});

module.exports = router;

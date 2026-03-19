const router = require("express").Router();
const { v4: uuidv4 } = require("uuid");
const path = require("path");
const fs = require("fs");
const { body, validationResult } = require("express-validator");
const { getDb, run, query, queryOne } = require("../database/db");
const { authenticate } = require("../middleware/auth");
const { auditLog } = require("../utils/audit");

const ADMIN_ROLES = ["admin", "super_admin"];

router.get("/", authenticate, async (req, res, next) => {
  try {
    const { sport, tournament_id, status, page = 1, limit = 20 } = req.query;
    const db = await getDb();
    let sql = "SELECT * FROM teams WHERE 1=1";
    const params = [];
    if (req.user.role === "team_manager") {
      sql += " AND id = ?";
      params.push(req.user.team_id);
    }
    if (sport) { sql += " AND sport = ?"; params.push(sport); }
    if (tournament_id) { sql += " AND tournament_id = ?"; params.push(tournament_id); }
    if (status) { sql += " AND status = ?"; params.push(status); }
    sql += " ORDER BY name ASC LIMIT ? OFFSET ?";
    params.push(Number(limit), (Number(page) - 1) * Number(limit));
    const teams = query(db, sql, params);
    const total = queryOne(db, "SELECT COUNT(*) as c FROM teams", []);
    const enriched = teams.map(t => {
      const pc = queryOne(db, "SELECT COUNT(*) as c FROM players WHERE team_id = ? AND status = 'active'", [t.id]);
      return { ...t, player_count: pc?.c || 0 };
    });
    res.json({ success: true, data: enriched, meta: { total: total.c, page: Number(page), limit: Number(limit) } });
  } catch (err) { next(err); }
});

router.post("/",
  authenticate,
  [body("name").trim().notEmpty().withMessage("Team name required"),
   body("sport").notEmpty().withMessage("Sport required")],
  async (req, res, next) => {
    try {
      if (!ADMIN_ROLES.includes(req.user.role)) {
        return res.status(403).json({ success: false, message: "Admin access required" });
      }
      const errors = validationResult(req);
      if (!errors.isEmpty())
        return res.status(422).json({ success: false, errors: errors.array() });

      const {
        name, sport, home_ground, tournament_id,
        head_coach, head_coach_phone, head_coach_email,
        team_manager, team_manager_phone, team_manager_email,
        doctor, doctor_phone, doctor_email,
        players = []
      } = req.body;

      const db = await getDb();

      if (tournament_id) {
        const t = queryOne(db, "SELECT id FROM tournaments WHERE id = ?", [tournament_id]);
        if (!t) return res.status(404).json({ success: false, message: "Tournament not found" });
      }

      if (tournament_id && players.length > 0) {
        for (const player of players) {
          if (!player.id_number) continue;
          const duplicate = queryOne(db,
            `SELECT p.name, t.name as team_name
             FROM players p
             JOIN teams t ON p.team_id = t.id
             WHERE p.id_number = ?
             AND t.tournament_id = ?
             AND p.status = 'active'`,
            [player.id_number, tournament_id]
          );
          if (duplicate) {
            return res.status(409).json({
              success: false,
              message: `Duplicate player detected: A player with ID number "${player.id_number}" is already registered in this tournament under team "${duplicate.team_name}". Player "${duplicate.name}" cannot be in two teams in the same tournament.`,
              code: "DUPLICATE_PLAYER",
              player_id_number: player.id_number,
              existing_team: duplicate.team_name,
              existing_player: duplicate.name,
            });
          }
        }
        const jerseyNumbers = players.map(p => p.jersey_number).filter(Boolean);
        const uniqueJerseys = new Set(jerseyNumbers);
        if (jerseyNumbers.length !== uniqueJerseys.size) {
          return res.status(409).json({
            success: false,
            message: "Duplicate jersey numbers found. Each player must have a unique jersey number.",
            code: "DUPLICATE_JERSEY",
          });
        }
      }

      const teamId = uuidv4();
      run(db,
        `INSERT INTO teams (
           id, user_id, tournament_id, name, sport, home_ground, status,
           head_coach, head_coach_phone, head_coach_email,
           team_manager, team_manager_phone, team_manager_email,
           doctor, doctor_phone, doctor_email
         ) VALUES (?, ?, ?, ?, ?, ?, 'active', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [teamId, req.user.id, tournament_id || null, name, sport, home_ground || null,
         head_coach || null, head_coach_phone || null, head_coach_email || null,
         team_manager || null, team_manager_phone || null, team_manager_email || null,
         doctor || null, doctor_phone || null, doctor_email || null]
      );

      const registeredPlayers = [];
      for (const player of players) {
        const playerId = uuidv4();
        run(db,
          `INSERT INTO players (id, team_id, user_id, name, position, jersey_number, dob, id_number, photo_url, nationality, phone, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
          [playerId, teamId, req.user.id,
           player.name || `Player ${registeredPlayers.length + 1}`,
           player.position || null, player.jersey_number || null,
           player.dob || null, player.id_number || null,
           player.photo_url || null, player.nationality || null, player.phone || null]
        );
        registeredPlayers.push(playerId);
      }

      run(db, "UPDATE teams SET player_count = ? WHERE id = ?", [registeredPlayers.length, teamId]);

      const team = queryOne(db, "SELECT * FROM teams WHERE id = ?", [teamId]);
      const teamPlayers = query(db, "SELECT * FROM players WHERE team_id = ? ORDER BY jersey_number", [teamId]);

      await auditLog({
        userId: req.user.id, userName: req.user.name, userEmail: req.user.email,
        action: "CREATE_TEAM", entityType: "team", entityId: teamId,
        details: `Registered team: ${name} with ${registeredPlayers.length} players`, req
      });

      res.status(201).json({
        success: true,
        message: `Team "${name}" registered with ${registeredPlayers.length} players`,
        data: { ...team, players: teamPlayers }
      });
    } catch (err) { next(err); }
  }
);

router.get("/:id", authenticate, async (req, res, next) => {
  try {
    const db = await getDb();
    const team = queryOne(db, "SELECT * FROM teams WHERE id = ?", [req.params.id]);
    if (!team) return res.status(404).json({ success: false, message: "Team not found" });
    if (req.user.role === "team_manager" && req.user.team_id !== req.params.id) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }
    let playerFields = "id, name, position, jersey_number, status, photo_url";
    if (ADMIN_ROLES.includes(req.user.role)) {
      playerFields = "*";
    }
    const players = query(db,
      `SELECT ${playerFields} FROM players WHERE team_id = ? AND status = 'active' ORDER BY jersey_number`,
      [req.params.id]
    );
    res.json({ success: true, data: { ...team, players } });
  } catch (err) { next(err); }
});

router.put("/:id", authenticate, async (req, res, next) => {
  try {
    if (!ADMIN_ROLES.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: "Admin access required" });
    }
    const db = await getDb();
    const team = queryOne(db, "SELECT id FROM teams WHERE id = ?", [req.params.id]);
    if (!team) return res.status(404).json({ success: false, message: "Team not found" });

    const {
      name, sport, home_ground, status, tournament_id,
      head_coach, head_coach_phone, head_coach_email,
      team_manager, team_manager_phone, team_manager_email,
      doctor, doctor_phone, doctor_email
    } = req.body;

    run(db,
      `UPDATE teams SET
        name = COALESCE(?, name), sport = COALESCE(?, sport),
        home_ground = COALESCE(?, home_ground), status = COALESCE(?, status),
        tournament_id = COALESCE(?, tournament_id),
        head_coach = COALESCE(?, head_coach), head_coach_phone = COALESCE(?, head_coach_phone),
        head_coach_email = COALESCE(?, head_coach_email),
        team_manager = COALESCE(?, team_manager), team_manager_phone = COALESCE(?, team_manager_phone),
        team_manager_email = COALESCE(?, team_manager_email),
        doctor = COALESCE(?, doctor), doctor_phone = COALESCE(?, doctor_phone),
        doctor_email = COALESCE(?, doctor_email),
        updated_at = datetime('now')
       WHERE id = ?`,
      [name||null, sport||null, home_ground||null, status||null, tournament_id||null,
       head_coach||null, head_coach_phone||null, head_coach_email||null,
       team_manager||null, team_manager_phone||null, team_manager_email||null,
       doctor||null, doctor_phone||null, doctor_email||null, req.params.id]
    );

    await auditLog({
      userId: req.user.id, userName: req.user.name, userEmail: req.user.email,
      action: "UPDATE_TEAM", entityType: "team", entityId: req.params.id,
      details: `Updated team: ${name || req.params.id}`, req
    });

    res.json({ success: true, message: "Team updated", data: queryOne(db, "SELECT * FROM teams WHERE id = ?", [req.params.id]) });
  } catch (err) { next(err); }
});

router.delete("/:id", authenticate, async (req, res, next) => {
  try {
    if (!ADMIN_ROLES.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: "Admin access required" });
    }
    const db = await getDb();
    const team = queryOne(db, "SELECT * FROM teams WHERE id = ?", [req.params.id]);
    if (!team) return res.status(404).json({ success: false, message: "Team not found" });
    run(db, "DELETE FROM teams WHERE id = ?", [req.params.id]);
    await auditLog({
      userId: req.user.id, userName: req.user.name, userEmail: req.user.email,
      action: "DELETE_TEAM", entityType: "team", entityId: req.params.id,
      details: `Deleted team: ${team.name}`, req
    });
    res.json({ success: true, message: "Team deleted" });
  } catch (err) { next(err); }
});

router.post("/:id/players",
  authenticate,
  [body("name").trim().notEmpty()],
  async (req, res, next) => {
    try {
      if (!ADMIN_ROLES.includes(req.user.role)) {
        return res.status(403).json({ success: false, message: "Admin access required" });
      }
      const db = await getDb();
      const team = queryOne(db, "SELECT * FROM teams WHERE id = ?", [req.params.id]);
      if (!team) return res.status(404).json({ success: false, message: "Team not found" });

      const { name, position, jersey_number, dob, id_number, photo_url, nationality, phone } = req.body;

      if (id_number && team.tournament_id) {
        const duplicate = queryOne(db,
          `SELECT p.name, t.name as team_name
           FROM players p JOIN teams t ON p.team_id = t.id
           WHERE p.id_number = ? AND t.tournament_id = ? AND p.status = 'active'`,
          [id_number, team.tournament_id]
        );
        if (duplicate) {
          return res.status(409).json({
            success: false,
            message: `Player with ID "${id_number}" is already registered in this tournament under team "${duplicate.team_name}".`,
            code: "DUPLICATE_PLAYER",
            existing_team: duplicate.team_name,
            existing_player: duplicate.name,
          });
        }
      }

      if (jersey_number) {
        const dupJersey = queryOne(db,
          "SELECT id FROM players WHERE team_id = ? AND jersey_number = ? AND status = 'active'",
          [req.params.id, jersey_number]
        );
        if (dupJersey) {
          return res.status(409).json({
            success: false,
            message: `Jersey number ${jersey_number} is already taken in this team.`,
            code: "DUPLICATE_JERSEY",
          });
        }
      }

      const playerId = uuidv4();
      run(db,
        `INSERT INTO players (id, team_id, user_id, name, position, jersey_number, dob, id_number, photo_url, nationality, phone, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
        [playerId, req.params.id, req.user.id, name, position||null, jersey_number||null,
         dob||null, id_number||null, photo_url||null, nationality||null, phone||null]
      );

      const count = queryOne(db, "SELECT COUNT(*) as c FROM players WHERE team_id = ? AND status = 'active'", [req.params.id]);
      run(db, "UPDATE teams SET player_count = ? WHERE id = ?", [count.c, req.params.id]);

      await auditLog({
        userId: req.user.id, userName: req.user.name, userEmail: req.user.email,
        action: "ADD_PLAYER", entityType: "player", entityId: playerId,
        details: `Added player: ${name} to team ${team.name}`, req
      });

      res.status(201).json({ success: true, message: "Player added", data: queryOne(db, "SELECT * FROM players WHERE id = ?", [playerId]) });
    } catch (err) { next(err); }
  }
);

router.put("/:id/players/:playerId", authenticate, async (req, res, next) => {
  try {
    if (!ADMIN_ROLES.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: "Admin access required" });
    }
    const db = await getDb();
    const player = queryOne(db, "SELECT * FROM players WHERE id = ? AND team_id = ?", [req.params.playerId, req.params.id]);
    if (!player) return res.status(404).json({ success: false, message: "Player not found" });

    const { name, position, jersey_number, dob, id_number, photo_url, nationality, phone } = req.body;
    run(db,
      `UPDATE players SET
        name = COALESCE(?, name), position = COALESCE(?, position),
        jersey_number = COALESCE(?, jersey_number), dob = COALESCE(?, dob),
        id_number = COALESCE(?, id_number), photo_url = COALESCE(?, photo_url),
        nationality = COALESCE(?, nationality), phone = COALESCE(?, phone),
        updated_at = datetime('now')
       WHERE id = ?`,
      [name||null, position||null, jersey_number||null, dob||null,
       id_number||null, photo_url||null, nationality||null, phone||null, req.params.playerId]
    );
    res.json({ success: true, message: "Player updated", data: queryOne(db, "SELECT * FROM players WHERE id = ?", [req.params.playerId]) });
  } catch (err) { next(err); }
});

router.delete("/:id/players/:playerId", authenticate, async (req, res, next) => {
  try {
    if (!ADMIN_ROLES.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: "Admin access required" });
    }
    const db = await getDb();
    const player = queryOne(db, "SELECT * FROM players WHERE id = ? AND team_id = ?", [req.params.playerId, req.params.id]);
    if (!player) return res.status(404).json({ success: false, message: "Player not found" });
    run(db, "DELETE FROM players WHERE id = ?", [req.params.playerId]);
    const count = queryOne(db, "SELECT COUNT(*) as c FROM players WHERE team_id = ? AND status = 'active'", [req.params.id]);
    run(db, "UPDATE teams SET player_count = ? WHERE id = ?", [count.c, req.params.id]);
    await auditLog({
      userId: req.user.id, userName: req.user.name, userEmail: req.user.email,
      action: "REMOVE_PLAYER", entityType: "player", entityId: req.params.playerId,
      details: `Removed player: ${player.name}`, req
    });
    res.json({ success: true, message: "Player removed" });
  } catch (err) { next(err); }
});

router.post("/:id/players/:playerId/photo", authenticate, async (req, res, next) => {
  try {
    if (!ADMIN_ROLES.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: "Admin access required" });
    }
    const { image_base64, mime_type = "image/jpeg" } = req.body;
    if (!image_base64) {
      return res.status(422).json({ success: false, message: "image_base64 is required" });
    }
    const uploadsDir = path.join(__dirname, "../../uploads/players");
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
    const ext = mime_type.split("/")[1] || "jpg";
    const filename = `player_${req.params.playerId}.${ext}`;
    const filepath = path.join(uploadsDir, filename);
    fs.writeFileSync(filepath, Buffer.from(image_base64, "base64"));
    const photo_url = `/uploads/players/${filename}`;
    const db = await getDb();
    run(db, "UPDATE players SET photo_url = ?, updated_at = datetime('now') WHERE id = ?", [photo_url, req.params.playerId]);
    res.json({ success: true, message: "Photo uploaded", data: { photo_url } });
  } catch (err) { next(err); }
});

module.exports = router;
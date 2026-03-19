// src/routes/dashboard.js
const router = require("express").Router();
const { getDb, queryOne, query } = require("../database/db");
const { authenticate } = require("../middleware/auth");

// ── GET /dashboard/stats ───────────────────────────────────────────────────────
router.get("/stats", authenticate, async (req, res, next) => {
  try {
    const db = await getDb();
    const uid = req.user.id;

    const activeTournaments  = queryOne(db, "SELECT COUNT(*) as c FROM tournaments WHERE user_id=? AND status='active'", [uid])?.c || 0;
    const totalTournaments   = queryOne(db, "SELECT COUNT(*) as c FROM tournaments WHERE user_id=?", [uid])?.c || 0;
    const registeredTeams    = queryOne(db, "SELECT COUNT(*) as c FROM teams WHERE user_id=?", [uid])?.c || 0;
    const matchesScheduled   = queryOne(db,
      "SELECT COUNT(*) as c FROM matches m JOIN tournaments t ON m.tournament_id=t.id WHERE t.user_id=?", [uid])?.c || 0;
    const liveMatches        = queryOne(db,
      "SELECT COUNT(*) as c FROM matches m JOIN tournaments t ON m.tournament_id=t.id WHERE t.user_id=? AND m.status='live'", [uid])?.c || 0;
    const completedMatches   = queryOne(db,
      "SELECT COUNT(*) as c FROM matches m JOIN tournaments t ON m.tournament_id=t.id WHERE t.user_id=? AND m.status='completed'", [uid])?.c || 0;
    const upcomingMatches    = queryOne(db,
      "SELECT COUNT(*) as c FROM matches m JOIN tournaments t ON m.tournament_id=t.id WHERE t.user_id=? AND m.status='scheduled' AND m.scheduled_at > datetime('now')", [uid])?.c || 0;
    const totalPlayers       = queryOne(db,
      "SELECT COUNT(*) as c FROM players p JOIN teams tm ON p.team_id=tm.id WHERE tm.user_id=?", [uid])?.c || 0;
    const pendingApprovals   = queryOne(db, "SELECT COUNT(*) as c FROM approvals WHERE user_id=? AND status='pending'", [uid])?.c || 0;
    const totalRevenue       = queryOne(db, "SELECT COALESCE(SUM(prize_pool),0) as s FROM tournaments WHERE user_id=?", [uid])?.s || 0;
    const totalOfficials     = queryOne(db, "SELECT COUNT(*) as c FROM officials WHERE user_id=?", [uid])?.c || 0;
    const disciplinaryOpen   = queryOne(db, "SELECT COUNT(*) as c FROM disciplinary WHERE user_id=? AND status='pending'", [uid])?.c || 0;

    // Sports breakdown
    const sportBreakdown = query(db,
      "SELECT sport, COUNT(*) as count FROM tournaments WHERE user_id=? GROUP BY sport", [uid]);

    // Recent matches (last 5 completed)
    const recentMatches = query(db,
      `SELECT m.id, m.home_score, m.away_score, m.status, m.scheduled_at,
              ht.name as home_team, at.name as away_team, t.name as tournament
       FROM matches m
       JOIN teams ht ON m.home_team_id = ht.id
       JOIN teams at ON m.away_team_id = at.id
       JOIN tournaments t ON m.tournament_id = t.id
       WHERE t.user_id = ? AND m.status = 'completed'
       ORDER BY m.updated_at DESC LIMIT 5`, [uid]
    );

    // Next 5 upcoming
    const upcomingList = query(db,
      `SELECT m.id, m.scheduled_at, m.venue, m.sport, m.round,
              ht.name as home_team, at.name as away_team, t.name as tournament
       FROM matches m
       JOIN teams ht ON m.home_team_id = ht.id
       JOIN teams at ON m.away_team_id = at.id
       JOIN tournaments t ON m.tournament_id = t.id
       WHERE t.user_id = ? AND m.status = 'scheduled' AND m.scheduled_at > datetime('now')
       ORDER BY m.scheduled_at ASC LIMIT 5`, [uid]
    );

    res.json({
      success: true,
      data: {
        summary: {
          activeTournaments, totalTournaments, registeredTeams,
          matchesScheduled, liveMatches, completedMatches, upcomingMatches,
          totalPlayers, pendingApprovals, totalRevenue,
          totalOfficials, disciplinaryOpen,
        },
        sportBreakdown,
        recentMatches,
        upcomingMatches: upcomingList,
      },
    });
  } catch (err) { next(err); }
});

// ── GET /dashboard/analytics ───────────────────────────────────────────────────
router.get("/analytics", authenticate, async (req, res, next) => {
  try {
    const db = await getDb();
    const uid = req.user.id;

    // Matches per month (last 6 months)
    const matchesByMonth = query(db,
      `SELECT strftime('%Y-%m', m.scheduled_at) as month, COUNT(*) as count
       FROM matches m JOIN tournaments t ON m.tournament_id=t.id
       WHERE t.user_id=? AND m.scheduled_at >= datetime('now', '-6 months')
       GROUP BY month ORDER BY month`, [uid]
    );

    // Teams per tournament
    const teamsPerTournament = query(db,
      `SELECT t.name as tournament, COUNT(tm.id) as team_count
       FROM tournaments t
       LEFT JOIN teams tm ON tm.tournament_id = t.id
       WHERE t.user_id=?
       GROUP BY t.id ORDER BY team_count DESC LIMIT 10`, [uid]
    );

    // Goals scored (football stats)
    const goalStats = queryOne(db,
      `SELECT SUM(m.home_score + m.away_score) as total_goals,
              AVG(m.home_score + m.away_score) as avg_goals_per_match
       FROM matches m JOIN tournaments t ON m.tournament_id=t.id
       WHERE t.user_id=? AND m.status='completed'`, [uid]
    );

    res.json({
      success: true,
      data: { matchesByMonth, teamsPerTournament, goalStats },
    });
  } catch (err) { next(err); }
});

module.exports = router;

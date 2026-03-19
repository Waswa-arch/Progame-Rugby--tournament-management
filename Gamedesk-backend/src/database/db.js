const initSqlJs = require("sql.js");
const path = require("path");
const fs = require("fs");

let db = null;
const DB_PATH = path.join(__dirname, "../../data/gamedesk.db");

async function getDb() {
  if (db) return db;
  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    db = new SQL.Database();
  }
  await applySchema(db);
  await seedData(db);
  persist(db);
  return db;
}

function persist(database) {
  const data = database.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

function run(database, sql, params = []) {
  database.run(sql, params);
  persist(database);
}

function query(database, sql, params = []) {
  const stmt = database.prepare(sql);
  const rows = [];
  stmt.bind(params);
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

function queryOne(database, sql, params = []) {
  const rows = query(database, sql, params);
  return rows.length ? rows[0] : null;
}

async function applySchema(db) {
  db.run(`PRAGMA journal_mode=WAL`);
  db.run(`PRAGMA foreign_keys=ON`);

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id               TEXT PRIMARY KEY,
      email            TEXT UNIQUE NOT NULL,
      password         TEXT NOT NULL,
      name             TEXT NOT NULL,
      phone            TEXT,
      role             TEXT DEFAULT 'admin',
      is_active        INTEGER DEFAULT 1,
      login_attempts   INTEGER DEFAULT 0,
      locked_until     TEXT DEFAULT NULL,
      last_login       TEXT DEFAULT NULL,
      last_seen        TEXT DEFAULT NULL,
      is_online        INTEGER DEFAULT 0,
      created_at       TEXT DEFAULT (datetime('now')),
      updated_at       TEXT DEFAULT (datetime('now')),
      created_by       TEXT DEFAULT NULL,
      team_id          TEXT DEFAULT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS token_blacklist (
      id             TEXT PRIMARY KEY,
      user_id        TEXT NOT NULL,
      token_hash     TEXT NOT NULL,
      blacklisted_at TEXT DEFAULT (datetime('now')),
      reason         TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS audit_log (
      id          TEXT PRIMARY KEY,
      user_id     TEXT,
      user_name   TEXT,
      user_email  TEXT,
      action      TEXT NOT NULL,
      entity_type TEXT,
      entity_id   TEXT,
      details     TEXT,
      ip_address  TEXT,
      user_agent  TEXT,
      created_at  TEXT DEFAULT (datetime('now'))
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS tournaments (
      id            TEXT PRIMARY KEY,
      user_id       TEXT NOT NULL,
      name          TEXT NOT NULL,
      sport         TEXT NOT NULL,
      format        TEXT DEFAULT 'league',
      status        TEXT DEFAULT 'draft',
      start_date    TEXT,
      end_date      TEXT,
      location      TEXT,
      description   TEXT,
      max_teams     INTEGER DEFAULT 16,
      prize_pool    REAL DEFAULT 0,
      created_at    TEXT DEFAULT (datetime('now')),
      updated_at    TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS teams (
      id                    TEXT PRIMARY KEY,
      user_id               TEXT NOT NULL,
      tournament_id         TEXT,
      name                  TEXT NOT NULL,
      sport                 TEXT NOT NULL,
      home_ground           TEXT,
      status                TEXT DEFAULT 'active',
      player_count          INTEGER DEFAULT 0,
      head_coach            TEXT,
      head_coach_phone      TEXT,
      head_coach_email      TEXT,
      team_manager          TEXT,
      team_manager_phone    TEXT,
      team_manager_email    TEXT,
      doctor                TEXT,
      doctor_phone          TEXT,
      doctor_email          TEXT,
      created_at            TEXT DEFAULT (datetime('now')),
      updated_at            TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id)       REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE SET NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS players (
      id            TEXT PRIMARY KEY,
      team_id       TEXT NOT NULL,
      user_id       TEXT NOT NULL,
      name          TEXT NOT NULL,
      position      TEXT,
      jersey_number INTEGER,
      dob           TEXT,
      id_number     TEXT,
      photo_url     TEXT,
      nationality   TEXT,
      phone         TEXT,
      status        TEXT DEFAULT 'active',
      created_at    TEXT DEFAULT (datetime('now')),
      updated_at    TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS matches (
      id             TEXT PRIMARY KEY,
      tournament_id  TEXT NOT NULL,
      home_team_id   TEXT NOT NULL,
      away_team_id   TEXT NOT NULL,
      venue          TEXT,
      scheduled_at   TEXT,
      status         TEXT DEFAULT 'scheduled',
      home_score     INTEGER DEFAULT 0,
      away_score     INTEGER DEFAULT 0,
      sport          TEXT,
      round          TEXT,
      match_number   INTEGER,
      referee        TEXT,
      notes          TEXT,
      created_at     TEXT DEFAULT (datetime('now')),
      updated_at     TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE,
      FOREIGN KEY (home_team_id)  REFERENCES teams(id),
      FOREIGN KEY (away_team_id)  REFERENCES teams(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS officials (
      id                 TEXT PRIMARY KEY,
      user_id            TEXT NOT NULL,
      name               TEXT NOT NULL,
      role               TEXT DEFAULT 'referee',
      sport              TEXT,
      badge_level        TEXT DEFAULT 'national',
      phone              TEXT,
      email              TEXT,
      status             TEXT DEFAULT 'active',
      matches_officiated INTEGER DEFAULT 0,
      rating             REAL DEFAULT 0,
      created_at         TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS disciplinary (
      id               TEXT PRIMARY KEY,
      user_id          TEXT NOT NULL,
      match_id         TEXT,
      player_id        TEXT,
      team_id          TEXT,
      type             TEXT NOT NULL,
      description      TEXT,
      sanction         TEXT,
      suspension_games INTEGER DEFAULT 0,
      status           TEXT DEFAULT 'pending',
      hearing_date     TEXT,
      resolved_at      TEXT,
      created_at       TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id)   REFERENCES users(id),
      FOREIGN KEY (match_id)  REFERENCES matches(id),
      FOREIGN KEY (player_id) REFERENCES players(id),
      FOREIGN KEY (team_id)   REFERENCES teams(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS approvals (
      id          TEXT PRIMARY KEY,
      user_id     TEXT NOT NULL,
      type        TEXT NOT NULL,
      entity_id   TEXT,
      entity_type TEXT,
      status      TEXT DEFAULT 'pending',
      notes       TEXT,
      created_at  TEXT DEFAULT (datetime('now')),
      resolved_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  persist(db);
}

async function seedData(db) {
  const existing = queryOne(db, "SELECT id FROM users WHERE email = ?", ["superadmin@progame.com"]);
  if (existing) return;

  const bcrypt = require("bcryptjs");
  const { v4: uuidv4 } = require("uuid");

  const superAdminId = uuidv4();
  db.run(
    `INSERT INTO users (id, email, password, name, phone, role, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [superAdminId, "superadmin@progame.com", bcrypt.hashSync("SuperAdmin123", 10),
     "Super Administrator", "+254700000000", "super_admin", 1]
  );

  const adminId = uuidv4();
  db.run(
    `INSERT INTO users (id, email, password, name, phone, role, is_active, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [adminId, "gamedesk254@gmail.com", bcrypt.hashSync("password123", 10),
     "GameDesk Admin", "+254721958716", "admin", 1, superAdminId]
  );

  const tournId = uuidv4();
  db.run(
    `INSERT INTO tournaments (id, user_id, name, sport, format, status, start_date, end_date, location, max_teams)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [tournId, adminId, "Nairobi Premier League 2025", "Football", "league",
     "active", "2025-06-01", "2025-12-15", "Nairobi, Kenya", 16]
  );

  const teamId = uuidv4();
  db.run(
    `INSERT INTO teams (
       id, user_id, tournament_id, name, sport, home_ground, status, player_count,
       head_coach, head_coach_phone, head_coach_email,
       team_manager, team_manager_phone, team_manager_email,
       doctor, doctor_phone, doctor_email
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      teamId, adminId, tournId, "Nairobi FC", "Football",
      "Nairobi Stadium", "active", 18,
      "Coach Kamau", "+254721000001", "kamau@nairobifc.co.ke",
      "Manager Njoroge", "+254721000002", "njoroge@nairobifc.co.ke",
      "Dr. Wanjiku", "+254721000003", "wanjiku@nairobifc.co.ke"
    ]
  );

  const tmId = uuidv4();
  db.run(
    `INSERT INTO users (id, email, password, name, phone, role, is_active, created_by, team_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [tmId, "kamau@nairobifc.co.ke", bcrypt.hashSync("teammanager123", 10),
     "Coach Kamau", "+254721000001", "team_manager", 1, adminId, teamId]
  );

  const positions = ["GK","CB","CB","LB","RB","CM","CM","CAM","LW","RW","ST","ST","GK","CB","RB","CM","LW","ST"];
  const dobs = ["2000-01-15","1999-03-22","2001-07-10","1998-11-05","2002-04-18","2000-08-30","1999-12-12","2001-02-28","2003-05-17","1997-09-03","2000-06-25","1999-10-14","2002-01-08","2001-03-19","1998-07-27","2000-11-11","2003-02-14","1999-08-09"];

  for (let i = 0; i < 18; i++) {
    db.run(
      `INSERT INTO players (id, team_id, user_id, name, position, jersey_number, dob, id_number, nationality, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [uuidv4(), teamId, adminId, `Player ${i + 1}`, positions[i], i + 1,
       dobs[i], `ID${String(10000000 + i).padStart(8, "0")}`, "Kenyan", "active"]
    );
  }

  const teamsForMatches = [teamId];
  for (let i = 0; i < 10; i++) {
    const tid = uuidv4();
    db.run(
      `INSERT INTO teams (id, user_id, tournament_id, name, sport, status, player_count)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [tid, adminId, tournId, `Team ${String.fromCharCode(65 + i)}`, "Football", "active", 18]
    );
    teamsForMatches.push(tid);
  }

  let matchNum = 1;
  for (let r = 0; r < 8 && matchNum <= 80; r++) {
    for (let m = 0; m < 10 && matchNum <= 80; m++) {
      const homeIdx = (r * 3 + m) % teamsForMatches.length;
      const awayIdx = (homeIdx + 1 + r) % teamsForMatches.length;
      if (homeIdx === awayIdx) continue;
      const d = new Date("2025-06-01");
      d.setDate(d.getDate() + r * 7 + m);
      db.run(
        `INSERT INTO matches (id, tournament_id, home_team_id, away_team_id, venue, scheduled_at, status, sport, round, match_number)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [uuidv4(), tournId, teamsForMatches[homeIdx], teamsForMatches[awayIdx],
         "Nairobi Stadium", d.toISOString().slice(0, 19), "scheduled",
         "Football", `Round ${r + 1}`, matchNum++]
      );
    }
  }

  db.run(
    `INSERT INTO officials (id, user_id, name, role, sport, badge_level, status, matches_officiated, rating)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [uuidv4(), adminId, "John Mwangi", "referee", "Football", "national", "active", 45, 4.3]
  );

  db.run(
    `INSERT INTO audit_log (id, user_id, user_name, user_email, action, entity_type, details)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [uuidv4(), superAdminId, "Super Administrator", "superadmin@progame.com",
     "SYSTEM_INIT", "system", "Database initialized with seed data"]
  );

  persist(db);
  console.log("✅ Super Admin:    superadmin@progame.com / SuperAdmin123");
  console.log("✅ Demo Admin:     gamedesk254@gmail.com / password123");
  console.log("✅ Team Manager:   kamau@nairobifc.co.ke / teammanager123");
}

module.exports = { getDb, run, query, queryOne, persist };
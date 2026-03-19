require("dotenv").config();

const express = require("express");
const cors    = require("cors");
const helmet  = require("helmet");
const morgan  = require("morgan");
const path    = require("path");

const { errorHandler, notFound } = require("./middleware/errorHandler");

const authRoutes         = require("./routes/auth");
const tournamentRoutes   = require("./routes/tournaments");
const teamRoutes         = require("./routes/teams");
const matchRoutes        = require("./routes/matches");
const officialRoutes     = require("./routes/officials");
const disciplinaryRoutes = require("./routes/disciplinary");
const dashboardRoutes    = require("./routes/dashboard");
const superadminRoutes   = require("./routes/superadmin");

const app = express();

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: ["http://localhost:3000", "http://localhost:5173", "http://localhost:4173"],
  credentials: true,
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("[:date[clf]] :method :url :status :response-time ms"));
}

app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "ProGame API", version: "3.0.0", timestamp: new Date().toISOString() });
});

app.use("/api/auth",         authRoutes);
app.use("/api/tournaments",  tournamentRoutes);
app.use("/api/teams",        teamRoutes);
app.use("/api/matches",      matchRoutes);
app.use("/api/officials",    officialRoutes);
app.use("/api/disciplinary", disciplinaryRoutes);
app.use("/api/dashboard",    dashboardRoutes);
app.use("/api/superadmin",   superadminRoutes);

app.get("/", (req, res) => {
  res.json({ name: "ProGame API", version: "3.0.0" });
});

app.use(notFound);
app.use(errorHandler);

module.exports = app;


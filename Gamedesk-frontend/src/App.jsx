import React, { useState, useEffect } from "react";

const COLORS = {
  bg: "#0A0E1A",
  surface: "#111827",
  surfaceAlt: "#161D2E",
  border: "#1E2A3A",
  accent: "#00D4FF",
  accentGold: "#FFB800",
  accentGreen: "#00E676",
  accentRed: "#FF4560",
  text: "#E8EDF5",
  textMuted: "#6B7A99",
  textDim: "#3D4F6E",
};

const style = (css) => css;

const globalStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    font-family: 'DM Sans', sans-serif;
    background: ${COLORS.bg};
    color: ${COLORS.text};
    min-height: 100vh;
    overflow-x: hidden;
  }

  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: ${COLORS.bg}; }
  ::-webkit-scrollbar-thumb { background: ${COLORS.border}; border-radius: 2px; }

  @keyframes pulse-dot {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.4; transform: scale(0.8); }
  }

  @keyframes slide-in {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes glow-pulse {
    0%, 100% { box-shadow: 0 0 20px rgba(0, 212, 255, 0.2); }
    50% { box-shadow: 0 0 40px rgba(0, 212, 255, 0.5); }
  }

  @keyframes ticker {
    0% { transform: translateX(0); }
    100% { transform: translateX(-50%); }
  }

  @keyframes float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-10px); }
  }

  .animate-in { animation: slide-in 0.4s ease forwards; }
  .glow-accent { animation: glow-pulse 3s ease-in-out infinite; }
  .float-anim { animation: float 4s ease-in-out infinite; }

  .nav-link {
    color: ${COLORS.textMuted};
    text-decoration: none;
    font-size: 14px;
    font-weight: 500;
    letter-spacing: 0.03em;
    transition: color 0.2s;
    cursor: pointer;
  }
  .nav-link:hover { color: ${COLORS.text}; }

  .btn-primary {
    background: ${COLORS.accent};
    color: ${COLORS.bg};
    border: none;
    padding: 10px 24px;
    border-radius: 6px;
    font-family: 'DM Sans', sans-serif;
    font-weight: 700;
    font-size: 14px;
    cursor: pointer;
    letter-spacing: 0.02em;
    transition: all 0.2s;
  }
  .btn-primary:hover { background: #33DDFF; transform: translateY(-1px); }

  .btn-ghost {
    background: transparent;
    color: ${COLORS.text};
    border: 1px solid ${COLORS.border};
    padding: 10px 24px;
    border-radius: 6px;
    font-family: 'DM Sans', sans-serif;
    font-weight: 600;
    font-size: 14px;
    cursor: pointer;
    transition: all 0.2s;
  }
  .btn-ghost:hover { border-color: ${COLORS.accent}; color: ${COLORS.accent}; }

  .card {
    background: ${COLORS.surface};
    border: 1px solid ${COLORS.border};
    border-radius: 12px;
    transition: border-color 0.2s;
  }
  .card:hover { border-color: #2A3A52; }

  .tag {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    border-radius: 4px;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    font-family: 'JetBrains Mono', monospace;
  }

  .sidebar-link {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 16px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
    color: ${COLORS.textMuted};
    cursor: pointer;
    transition: all 0.2s;
    text-decoration: none;
  }
  .sidebar-link:hover { background: ${COLORS.surfaceAlt}; color: ${COLORS.text}; }
  .sidebar-link.active { background: rgba(0,212,255,0.1); color: ${COLORS.accent}; border-left: 2px solid ${COLORS.accent}; }
`;

// ─── ICONS ────────────────────────────────────────────────────────────────────
const Icon = ({ name, size = 20, color = "currentColor" }) => {
  const icons = {
    trophy: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" viewBox="0 0 24 24"><path d="M6 9H4a2 2 0 01-2-2V5h4M18 9h2a2 2 0 002-2V5h-4M12 17v4m-4 0h8M6 9a6 6 0 0012 0V3H6v6z"/></svg>,
    users: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>,
    calendar: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>,
    shield: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
    chart: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" viewBox="0 0 24 24"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>,
    globe: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 010 20M12 2a15.3 15.3 0 000 20"/></svg>,
    dashboard: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>,
    match: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>,
    team: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" viewBox="0 0 24 24"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v1h8v-1zM18 14a3 3 0 00-3 3h4a3 3 0 00-3-3z"/></svg>,
    dollar: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" viewBox="0 0 24 24"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>,
    check: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2.5" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>,
    alert: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
    menu: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
    close: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    live: <svg width={size} height={size} fill={color} viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/></svg>,
    football: "⚽",
    basketball: "🏀",
    rugby: "🏉",
    athletics: "🏃",
    logout: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>,
    plus: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    star: <svg width={size} height={size} fill={color} viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 6.91-1.01L12 2z"/></svg>,
    eye: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
  };
  const icon = icons[name];
  if (typeof icon === "string") return <span style={{ fontSize: size }}>{icon}</span>;
  return icon || null;
};

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const FEATURES = [
  { icon: "users", title: "Player Registration", desc: "Streamlined onboarding with AI-powered biometric verification, automated eligibility checks, and document processing.", color: "#00D4FF" },
  { icon: "calendar", title: "Match Management", desc: "Intelligent fixture scheduling, lineup management, and real-time score tracking across all competitions.", color: "#FFB800" },
  { icon: "shield", title: "Officials Management", desc: "Smart assignment system with availability tracking, conflict detection, and post-match performance analytics.", color: "#00E676" },
  { icon: "alert", title: "Disciplinary System", desc: "Digital incident reporting, automated hearing scheduling, and comprehensive suspension tracking.", color: "#FF4560" },
  { icon: "chart", title: "Statistics & Analytics", desc: "Real-time player and team statistics with advanced analytics dashboards and exportable reports.", color: "#A78BFA" },
  { icon: "globe", title: "Multi-Sport Support", desc: "Unified platform for Football, Basketball, Rugby, and Athletics with sport-specific rule engines.", color: "#F472B6" },
];

const SPORTS = ["All Sports", "Football", "Basketball", "Rugby", "Athletics"];

const MATCHES = []; // empty = no live matches

const STAT_CARDS = [
  { label: "Active Tournaments", value: "0", icon: "trophy", color: "#00D4FF", delta: null },
  { label: "Registered Teams", value: "1", icon: "team", color: "#00E676", delta: "+1" },
  { label: "Matches Scheduled", value: "80", icon: "calendar", color: "#FFB800", delta: "+80" },
  { label: "Total Revenue", value: "$0", icon: "dollar", color: "#A78BFA", delta: null },
  { label: "Pending Approvals", value: "0", icon: "check", color: "#F472B6", delta: null },
  { label: "Upcoming Matches", value: "0", icon: "match", color: "#FF4560", delta: null },
];

const QUICK_TABS = ["Overview", "My Tournaments", "Upcoming Matches", "Pending Approvals"];

const RECENT_ACTIVITY = [
  { time: "2h ago", event: "Team 'Nairobi FC' registered", type: "team" },
  { time: "5h ago", event: "Tournament draft saved", type: "tournament" },
  { time: "1d ago", event: "80 matches auto-scheduled", type: "match" },
  { time: "2d ago", event: "Account verified successfully", type: "check" },
];

// ─── TICKER ───────────────────────────────────────────────────────────────────
const ScoreTicker = () => {
  const items = ["⚽ Chelsea 2–1 Arsenal · 87' LIVE", "🏀 Lakers 98–102 Warriors · Q4 LIVE", "🏉 SA 34–18 NZ · FT", "🏃 100m Final › Results Available", "⚽ Man City 0–0 Liverpool · 45+2' LIVE"];
  const doubled = [...items, ...items];
  return (
    <div style={{ background: "#0D1520", borderBottom: `1px solid ${COLORS.border}`, overflow: "hidden", height: 36, display: "flex", alignItems: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 0, width: "100%", overflow: "hidden" }}>
        <div style={{ background: COLORS.accentRed, color: "#fff", padding: "0 14px", height: 36, display: "flex", alignItems: "center", fontSize: 10, fontWeight: 800, letterSpacing: "0.12em", fontFamily: "'JetBrains Mono', monospace", flexShrink: 0, zIndex: 2 }}>
          ● LIVE
        </div>
        <div style={{ overflow: "hidden", flex: 1, position: "relative" }}>
          <div style={{ display: "flex", gap: 48, animation: "ticker 30s linear infinite", whiteSpace: "nowrap", paddingLeft: 24 }}>
            {doubled.map((item, i) => (
              <span key={i} style={{ fontSize: 12, color: COLORS.textMuted, fontFamily: "'JetBrains Mono', monospace" }}>{item}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── LANDING PAGE ─────────────────────────────────────────────────────────────
const LandingPage = ({ onLogin }) => {
  const [activeSport, setActiveSport] = useState("All Sports");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [currentSection, setCurrentSection] = useState("home");

  return (
    <div style={{ minHeight: "100vh", background: COLORS.bg }}>
      {/* NAV */}
      <nav style={{ position: "sticky", top: 0, zIndex: 100, background: "rgba(10,14,26,0.95)", backdropFilter: "blur(16px)", borderBottom: `1px solid ${COLORS.border}` }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 32, height: 32, background: `linear-gradient(135deg, ${COLORS.accent}, #0066FF)`, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ color: "#fff", fontFamily: "'Bebas Neue'", fontSize: 16, letterSpacing: 1 }}>G</span>
              </div>
              <span style={{ fontFamily: "'Bebas Neue'", fontSize: 22, letterSpacing: 3, color: COLORS.text }}>GAMEDESK</span>
            </div>
            <div style={{ display: "flex", gap: 28, alignItems: "center" }}>
              {["Features", "About"].map(link => (
                <span key={link} className="nav-link" onClick={() => setCurrentSection(link.toLowerCase())}>{link}</span>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <button className="btn-primary glow-accent" onClick={onLogin}>Sign In</button>
          </div>
        </div>
      </nav>

      <ScoreTicker />

      {/* HERO */}
      <section style={{ maxWidth: 1200, margin: "0 auto", padding: "80px 24px 60px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "center" }}>
        <div style={{ animation: "slide-in 0.6s ease forwards" }}>
          <div className="tag" style={{ background: "rgba(0,212,255,0.1)", color: COLORS.accent, marginBottom: 20 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: COLORS.accent, animation: "pulse-dot 2s infinite", display: "inline-block" }} />
            AI-Powered Platform
          </div>
          <h1 style={{ fontFamily: "'Bebas Neue'", fontSize: 72, lineHeight: 0.95, letterSpacing: 2, color: COLORS.text, marginBottom: 24 }}>
            PLAYER<br />
            <span style={{ color: COLORS.accent }}>MANAGEMENT</span><br />
            MADE SIMPLE
          </h1>
          <p style={{ fontSize: 17, color: COLORS.textMuted, lineHeight: 1.7, marginBottom: 36, maxWidth: 440 }}>
            The complete tournament management suite with AI-powered biometric verification and document processing. Run your leagues like a pro.
          </p>
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            <button className="btn-primary glow-accent" onClick={onLogin} style={{ padding: "14px 32px", fontSize: 15 }}>Sign In to Dashboard</button>
          </div>
          <div style={{ display: "flex", gap: 32, marginTop: 48 }}>
            {[["500+", "Tournaments"], ["12K+", "Players"], ["4", "Sports"]].map(([v, l]) => (
              <div key={l}>
                <div style={{ fontFamily: "'Bebas Neue'", fontSize: 32, color: COLORS.accent, letterSpacing: 2 }}>{v}</div>
                <div style={{ fontSize: 12, color: COLORS.textMuted, letterSpacing: "0.08em", textTransform: "uppercase" }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* MOCK DASHBOARD SCREENSHOT */}
        <div className="float-anim" style={{ position: "relative" }}>
          <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 16, overflow: "hidden", boxShadow: "0 40px 80px rgba(0,0,0,0.6), 0 0 60px rgba(0,212,255,0.08)" }}>
            {/* Mock header */}
            <div style={{ background: "#0D1520", padding: "12px 20px", display: "flex", alignItems: "center", gap: 8 }}>
              {["#FF5F57","#FEBC2E","#28C840"].map(c => <div key={c} style={{ width: 10, height: 10, borderRadius: "50%", background: c }} />)}
              <div style={{ flex: 1, background: COLORS.border, borderRadius: 4, height: 20, marginLeft: 12 }} />
            </div>
            {/* Mock content */}
            <div style={{ padding: 20, display: "grid", gridTemplateColumns: "100px 1fr", gap: 16 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {["Dashboard","Tournaments","Matches","Teams"].map((item, i) => (
                  <div key={item} style={{ padding: "8px 10px", borderRadius: 6, background: i === 0 ? "rgba(0,212,255,0.15)" : "transparent", color: i === 0 ? COLORS.accent : COLORS.textDim, fontSize: 11, fontWeight: 600 }}>{item}</div>
                ))}
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, color: COLORS.text }}>Overview</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  {[["Active", "3", COLORS.accent], ["Teams", "55", COLORS.accentGreen], ["Matches", "80", COLORS.accentGold], ["Revenue", "$2.4K", "#A78BFA"]].map(([l, v, c]) => (
                    <div key={l} style={{ background: COLORS.surfaceAlt, borderRadius: 8, padding: "10px 12px", border: `1px solid ${COLORS.border}` }}>
                      <div style={{ fontSize: 10, color: COLORS.textMuted }}>{l}</div>
                      <div style={{ fontFamily: "'Bebas Neue'", fontSize: 22, color: c, letterSpacing: 1 }}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          {/* Floating badge */}
          <div style={{ position: "absolute", bottom: -16, right: -16, background: COLORS.accentGreen, color: COLORS.bg, padding: "10px 16px", borderRadius: 10, fontSize: 11, fontWeight: 800, letterSpacing: "0.06em", boxShadow: "0 8px 24px rgba(0,230,118,0.4)" }}>
            ✓ &nbsp;LIVE TRACKING
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" style={{ maxWidth: 1200, margin: "0 auto", padding: "60px 24px" }}>
        <div style={{ textAlign: "center", marginBottom: 52 }}>
          <div className="tag" style={{ background: "rgba(255,184,0,0.1)", color: COLORS.accentGold, marginBottom: 16, display: "inline-flex" }}>Platform Features</div>
          <h2 style={{ fontFamily: "'Bebas Neue'", fontSize: 52, letterSpacing: 3, color: COLORS.text }}>EVERYTHING YOU NEED</h2>
          <p style={{ color: COLORS.textMuted, marginTop: 12, maxWidth: 480, margin: "12px auto 0" }}>One unified platform to manage every aspect of your tournament.</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
          {FEATURES.map((f, i) => (
            <div key={i} className="card" style={{ padding: 28, cursor: "default", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: 0, right: 0, width: 80, height: 80, background: `radial-gradient(circle, ${f.color}15, transparent)`, borderRadius: "0 12px 0 80px" }} />
              <div style={{ width: 44, height: 44, borderRadius: 10, background: `${f.color}18`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 18 }}>
                <Icon name={f.icon} size={22} color={f.color} />
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 10, color: COLORS.text }}>{f.title}</h3>
              <p style={{ fontSize: 13.5, color: COLORS.textMuted, lineHeight: 1.65 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>


      {/* CTA */}
      <section style={{ maxWidth: 1200, margin: "0 auto 80px", padding: "0 24px" }}>
        <div style={{ background: `linear-gradient(135deg, rgba(0,212,255,0.08), rgba(0,102,255,0.05))`, border: `1px solid rgba(0,212,255,0.2)`, borderRadius: 20, padding: "60px 48px", textAlign: "center" }}>
          <h2 style={{ fontFamily: "'Bebas Neue'", fontSize: 52, letterSpacing: 3, color: COLORS.text, marginBottom: 16 }}>READY TO MANAGE?</h2>
          <p style={{ color: COLORS.textMuted, marginBottom: 32, fontSize: 16 }}>Already an authorized tournament admin? Sign in to access your dashboard.</p>
          <button className="btn-primary glow-accent" onClick={onLogin} style={{ padding: "16px 40px", fontSize: 16 }}>Sign In to ProGame</button>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ borderTop: `1px solid ${COLORS.border}`, padding: "28px 24px", textAlign: "center" }}>
        <p style={{ color: COLORS.textDim, fontSize: 13, fontFamily: "'JetBrains Mono', monospace" }}>
          © 2025 GameDesk · Built for tournament organizers, by sports enthusiasts.
        </p>
      </footer>
    </div>
  );
};


// ─── LOGIN PAGE ───────────────────────────────────────────────────────────────
const LoginPage = ({ onLogin, onBack }) => {
  const [email, setEmail]               = useState("");
  const [password, setPassword]         = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError]               = useState("");
  const [loading, setLoading]           = useState(false);
  const [attemptsRemaining, setAttemptsRemaining] = useState(null);
  const [lockedUntil, setLockedUntil]   = useState(null);
  const [countdown, setCountdown]       = useState(0);

  useEffect(() => {
    if (!lockedUntil) return;
    const interval = setInterval(() => {
      const secondsLeft = Math.ceil((new Date(lockedUntil) - new Date()) / 1000);
      if (secondsLeft <= 0) {
        setLockedUntil(null); setCountdown(0);
        setError(""); setAttemptsRemaining(5);
        clearInterval(interval);
      } else { setCountdown(secondsLeft); }
    }, 1000);
    return () => clearInterval(interval);
  }, [lockedUntil]);

  const formatCountdown = (s) => `${Math.floor(s/60)}:${(s%60).toString().padStart(2,"0")}`;

  const handleSubmit = async () => {
    if (lockedUntil) return;
    setError("");
    if (!email || !password) { setError("Please enter your email and password."); return; }
    setLoading(true);
    try {
      const res  = await fetch("http://localhost:3001/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem("gd_token", data.data.token);
        localStorage.setItem("gd_user", JSON.stringify(data.data.user));
        onLogin(data.data.user);
      } else if (data.code === "ACCOUNT_LOCKED") {
        setLockedUntil(data.locked_until);
        setCountdown(data.seconds_remaining);
        setError("LOCKED");
      } else if (data.code === "ACCOUNT_DEACTIVATED") {
        setError("Your account has been deactivated. Contact the Super Administrator.");
      } else {
        setError(data.message || "Invalid email or password.");
        if (data.attempts_remaining !== undefined) setAttemptsRemaining(data.attempts_remaining);
      }
    } catch (err) {
      setError("Cannot connect to server. Make sure the backend is running.");
    }
    setLoading(false);
  };

  const handleKeyDown = (e) => { if (e.key === "Enter") handleSubmit(); };
  const isLocked = lockedUntil && countdown > 0;

  return (
    <div style={{ minHeight:"100vh", background:COLORS.bg, display:"flex", alignItems:"center", justifyContent:"center", position:"relative", overflow:"hidden" }}>
      <div style={{ position:"absolute", inset:0, backgroundImage:`linear-gradient(${COLORS.border} 1px, transparent 1px), linear-gradient(90deg, ${COLORS.border} 1px, transparent 1px)`, backgroundSize:"40px 40px", opacity:0.3 }}/>
      <div style={{ position:"absolute", top:"20%", left:"15%", width:300, height:300, borderRadius:"50%", background:"rgba(0,212,255,0.06)", filter:"blur(80px)" }}/>
      <div style={{ position:"absolute", bottom:"20%", right:"15%", width:250, height:250, borderRadius:"50%", background:"rgba(255,184,0,0.05)", filter:"blur(80px)" }}/>

      <div style={{ position:"relative", width:"100%", maxWidth:420, margin:"0 24px", background:COLORS.surface, border:`1px solid ${COLORS.border}`, borderRadius:20, padding:"48px 40px", boxShadow:"0 40px 80px rgba(0,0,0,0.5)" }}>
        <div style={{ position:"absolute", top:0, left:"10%", right:"10%", height:2, background:`linear-gradient(90deg, transparent, ${COLORS.accent}, transparent)`, borderRadius:2 }}/>

        {onBack && (
          <button onClick={onBack} style={{ background:"none", border:"none", color:COLORS.textMuted, cursor:"pointer", fontSize:13, display:"flex", alignItems:"center", gap:6, marginBottom:28, padding:0, fontFamily:"'DM Sans'" }}>
            ← Back
          </button>
        )}

        <div style={{ textAlign:"center", marginBottom:32 }}>
          <div style={{ width:56, height:56, background:`linear-gradient(135deg, ${COLORS.accent}, #0066FF)`, borderRadius:14, display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 16px", boxShadow:`0 8px 24px rgba(0,212,255,0.3)` }}>
            <span style={{ fontFamily:"'Bebas Neue'", fontSize:28, color:"#fff", letterSpacing:1 }}>P</span>
          </div>
          <div style={{ fontFamily:"'Bebas Neue'", fontSize:28, letterSpacing:4, color:COLORS.text }}>PROGAME</div>
          <div style={{ fontSize:13, color:COLORS.textMuted, marginTop:4 }}>Administrator Portal</div>
        </div>

        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:28 }}>
          <div style={{ flex:1, height:1, background:COLORS.border }}/>
          <span style={{ fontSize:11, color:COLORS.textDim, fontFamily:"'JetBrains Mono'", letterSpacing:"0.1em" }}>🔒 ADMIN ACCESS ONLY</span>
          <div style={{ flex:1, height:1, background:COLORS.border }}/>
        </div>

        {isLocked && (
          <div style={{ background:"rgba(255,69,96,0.08)", border:`1px solid rgba(255,69,96,0.4)`, borderRadius:10, padding:"20px", marginBottom:20, textAlign:"center" }}>
            <div style={{ fontSize:32, marginBottom:8 }}>🔒</div>
            <div style={{ fontFamily:"'Bebas Neue'", fontSize:22, letterSpacing:2, color:COLORS.accentRed, marginBottom:4 }}>ACCOUNT LOCKED</div>
            <div style={{ fontSize:13, color:COLORS.textMuted, marginBottom:12 }}>Too many failed attempts. Try again in:</div>
            <div style={{ fontFamily:"'JetBrains Mono'", fontSize:40, fontWeight:700, color:COLORS.accentRed, letterSpacing:4 }}>{formatCountdown(countdown)}</div>
            <div style={{ fontSize:11, color:COLORS.textDim, marginTop:8, fontFamily:"'JetBrains Mono'" }}>minutes : seconds</div>
          </div>
        )}

        {error && error !== "LOCKED" && (
          <div style={{ background:"rgba(255,69,96,0.08)", border:`1px solid rgba(255,69,96,0.3)`, borderRadius:8, padding:"12px 16px", marginBottom:20, fontSize:13, color:COLORS.accentRed, display:"flex", alignItems:"flex-start", gap:10 }}>
            <span style={{ fontSize:16, flexShrink:0 }}>⚠️</span>
            <div>
              <div>{error}</div>
              {attemptsRemaining !== null && attemptsRemaining > 0 && (
                <div style={{ marginTop:6, fontFamily:"'JetBrains Mono'", fontSize:11, color:COLORS.textMuted }}>
                  {attemptsRemaining} attempt{attemptsRemaining !== 1 ? "s" : ""} remaining before lockout
                </div>
              )}
            </div>
          </div>
        )}

        {attemptsRemaining !== null && attemptsRemaining <= 2 && !isLocked && (
          <div style={{ background:"rgba(255,184,0,0.08)", border:`1px solid rgba(255,184,0,0.3)`, borderRadius:8, padding:"10px 14px", marginBottom:16, display:"flex", alignItems:"center", gap:8 }}>
            <span>⚡</span>
            <span style={{ fontSize:12, color:COLORS.accentGold, fontFamily:"'JetBrains Mono'" }}>
              Warning: {attemptsRemaining} attempt{attemptsRemaining !== 1 ? "s" : ""} left before 5-minute lockout
            </span>
          </div>
        )}

        {!isLocked && (
          <>
            <div style={{ marginBottom:16 }}>
              <label style={{ fontSize:12, color:COLORS.textMuted, fontWeight:600, letterSpacing:"0.06em", textTransform:"uppercase", display:"block", marginBottom:8, fontFamily:"'JetBrains Mono'" }}>Email Address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} onKeyDown={handleKeyDown} placeholder="admin@progame.com"
                style={{ width:"100%", padding:"12px 16px", background:COLORS.surfaceAlt, border:`1px solid ${COLORS.border}`, borderRadius:8, color:COLORS.text, fontSize:14, fontFamily:"'DM Sans'", outline:"none", boxSizing:"border-box" }}
                onFocus={e => e.target.style.borderColor=COLORS.accent}
                onBlur={e => e.target.style.borderColor=COLORS.border}
              />
            </div>
            <div style={{ marginBottom:28 }}>
              <label style={{ fontSize:12, color:COLORS.textMuted, fontWeight:600, letterSpacing:"0.06em", textTransform:"uppercase", display:"block", marginBottom:8, fontFamily:"'JetBrains Mono'" }}>Password</label>
              <div style={{ position:"relative" }}>
                <input type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} onKeyDown={handleKeyDown} placeholder="••••••••"
                  style={{ width:"100%", padding:"12px 48px 12px 16px", background:COLORS.surfaceAlt, border:`1px solid ${COLORS.border}`, borderRadius:8, color:COLORS.text, fontSize:14, fontFamily:"'DM Sans'", outline:"none", boxSizing:"border-box" }}
                  onFocus={e => e.target.style.borderColor=COLORS.accent}
                  onBlur={e => e.target.style.borderColor=COLORS.border}
                />
                <button onClick={() => setShowPassword(!showPassword)}
                  style={{ position:"absolute", right:14, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", padding:0 }}>
                  <Icon name="eye" size={16} color={COLORS.textMuted}/>
                </button>
              </div>
            </div>
            <button onClick={handleSubmit} disabled={loading}
              style={{ width:"100%", padding:"14px", background:loading?COLORS.border:COLORS.accent, color:loading?COLORS.textMuted:COLORS.bg, border:"none", borderRadius:8, fontSize:15, fontWeight:800, fontFamily:"'DM Sans'", cursor:loading?"not-allowed":"pointer", letterSpacing:"0.04em", transition:"all 0.2s" }}>
              {loading ? "SIGNING IN..." : "SIGN IN"}
            </button>
          </>
        )}

        <div style={{ textAlign:"center", marginTop:24 }}>
          <p style={{ fontSize:11, color:COLORS.textDim, fontFamily:"'JetBrains Mono'" }}>🔐 Restricted to authorized administrators only</p>
          <p style={{ fontSize:11, color:COLORS.textDim, fontFamily:"'JetBrains Mono'", marginTop:4 }}>Contact your Super Admin if you cannot log in</p>
        </div>
      </div>

      <div style={{ position:"absolute", bottom:24, left:0, right:0, textAlign:"center" }}>
        <p style={{ fontSize:12, color:COLORS.textDim, fontFamily:"'JetBrains Mono'" }}>© 2025 ProGame · Tournament Management System</p>
      </div>
    </div>
  );
};


// ─── DASHBOARD ────────────────────────────────────────────────────────────────
const Dashboard = ({ onLogout, user }) => {
  const [activePage, setActivePage]             = useState("overview");
  const [selectedItem, setSelectedItem]         = useState(null);
  const [slidePanel, setSlidePanel]             = useState(null);
  const [panelType, setPanelType]               = useState(null);
  const [activeTournament, setActiveTournament] = useState(null);
  const [tournamentSubPage, setTournamentSubPage] = useState("overview");
  const [selectedTournForTeams, setSelectedTournForTeams] = useState("1");

  const isSuperAdmin = user?.role === "super_admin";

  // ── SIDEBAR LINKS ──────────────────────────────────────────────────────────
  const sideLinks = isSuperAdmin ? [
    { id: "overview",     label: "Dashboard",    icon: "dashboard" },
    { id: "tournaments",  label: "Tournaments",  icon: "trophy"    },
    { id: "teams",        label: "Teams",        icon: "team"      },
    { id: "disciplinary", label: "Disciplinary", icon: "alert"     },
    { id: "admins",       label: "Admin Mgmt",   icon: "users"     },
  ] : [
    { id: "overview",     label: "Dashboard",    icon: "dashboard" },
    { id: "tournaments",  label: "Tournaments",  icon: "trophy"    },
    { id: "teams",        label: "Teams",        icon: "team"      },
    { id: "matches",      label: "Matches",      icon: "match"     },
    { id: "disciplinary", label: "Disciplinary", icon: "alert"     },
  ];

  const openPanel = (type, mode, item = null) => {
    setPanelType(type); setSlidePanel(mode);
    if (item) setSelectedItem(item);
  };
  const closePanel = () => { setSlidePanel(null); setPanelType(null); };

  const openTournament = (t) => {
    setActiveTournament(t);
    setTournamentSubPage("overview");
    setActivePage("tournaments");
  };

  // ── MOCK DATA ──────────────────────────────────────────────────────────────
  const mockTournaments = [
    { id:"1", name:"Nairobi Premier League 2025", sport:"Football",   format:"League",         status:"Active",       start_date:"2025-06-01", end_date:"2025-12-15", location:"Nairobi",  teams:11, matches:80, players:198, disciplinary:2, completed:3, live:1  },
    { id:"2", name:"NBA Summer League",           sport:"Basketball", format:"Knockout",       status:"Draft",        start_date:"2025-07-01", end_date:"2025-08-30", location:"Mombasa",  teams:8,  matches:15, players:96,  disciplinary:0, completed:0, live:0  },
    { id:"3", name:"Rugby Cup 2025",              sport:"Rugby",      format:"Group+Knockout", status:"Registration", start_date:"2025-09-01", end_date:"2025-11-30", location:"Kisumu",   teams:6,  matches:20, players:72,  disciplinary:1, completed:0, live:0  },
  ];

  const hasActiveTournaments = mockTournaments.length > 0;

  const mockTeamsByTournament = {
    "1": [
      { id:"t1", name:"Nairobi FC",  coach:"Coach Kamau",   manager:"Manager Njoroge", doctor:"Dr. Wanjiku",  players:18, officials:3, status:"Active",   clearance:"Approved",   registered_by:"Team Manager", registered_at:"Mar 10" },
      { id:"t2", name:"Team Alpha",  coach:"Coach Ali",     manager:"Manager Ouma",    doctor:"—",            players:16, officials:2, status:"Active",   clearance:"Pending",    registered_by:"Admin",        registered_at:"Mar 10" },
      { id:"t3", name:"Team Beta",   coach:"Coach Omondi",  manager:"Manager Kibe",    doctor:"Dr. Njeri",    players:17, officials:3, status:"Active",   clearance:"Approved",   registered_by:"Admin",        registered_at:"Mar 8"  },
      { id:"t4", name:"Team C",      coach:"Coach Mwenda",  manager:"—",               doctor:"—",            players:14, officials:1, status:"Active",   clearance:"Incomplete",  registered_by:"Admin",        registered_at:"Mar 8"  },
      { id:"t5", name:"Team D",      coach:"Coach Baraka",  manager:"Manager Halima",  doctor:"Dr. Ouma",     players:18, officials:3, status:"Active",   clearance:"Approved",   registered_by:"Admin",        registered_at:"Mar 6"  },
    ],
    "2": [
      { id:"t6", name:"Lakers KE",   coach:"Coach Njeru",   manager:"Manager Waweru",  doctor:"—",            players:12, officials:2, status:"Active",   clearance:"Approved",   registered_by:"Admin",        registered_at:"Mar 1"  },
      { id:"t7", name:"Bulls KE",    coach:"Coach Waweru",  manager:"—",               doctor:"—",            players:12, officials:1, status:"Inactive", clearance:"Pending",    registered_by:"Admin",        registered_at:"Mar 1"  },
    ],
    "3": [
      { id:"t8", name:"Rhinos RFC",  coach:"Coach Ochieng", manager:"Manager Mutua",   doctor:"Dr. Kamau",    players:22, officials:3, status:"Active",   clearance:"Pending",    registered_by:"Team Manager", registered_at:"Mar 5"  },
    ],
  };

  const mockPlayersByTeam = {
    "t1": [
      { id:1,  name:"Player 1",  jersey:1,  position:"GK",  dob:"Jan 15, 2000", id_number:"ID10000000" },
      { id:2,  name:"Player 2",  jersey:2,  position:"CB",  dob:"Mar 22, 1999", id_number:"ID10000001" },
      { id:3,  name:"Player 3",  jersey:3,  position:"CB",  dob:"Jul 10, 2001", id_number:"ID10000002" },
      { id:4,  name:"Player 4",  jersey:4,  position:"LB",  dob:"Nov 5, 1998",  id_number:"ID10000003" },
      { id:5,  name:"Player 5",  jersey:5,  position:"RB",  dob:"Apr 18, 2002", id_number:"ID10000004" },
      { id:6,  name:"Player 6",  jersey:6,  position:"CM",  dob:"Aug 30, 2000", id_number:"ID10000005" },
      { id:7,  name:"Player 7",  jersey:7,  position:"CM",  dob:"Dec 12, 1999", id_number:"ID10000006" },
      { id:8,  name:"Player 8",  jersey:8,  position:"CAM", dob:"Feb 28, 2001", id_number:"ID10000007" },
      { id:9,  name:"Player 9",  jersey:9,  position:"LW",  dob:"May 17, 2003", id_number:"ID10000008" },
      { id:10, name:"Player 10", jersey:10, position:"RW",  dob:"Sep 3, 1997",  id_number:"ID10000009" },
      { id:11, name:"Player 11", jersey:11, position:"ST",  dob:"Jun 25, 2000", id_number:"ID10000010" },
    ],
  };

  const mockMatchesByTournament = {
    "1": [
      { id:1, home:"Nairobi FC",  away:"Team Alpha", round:"Round 1", venue:"Nairobi Stadium", date:"Jun 8, 15:00",  status:"Scheduled", hs:0,  as:0  },
      { id:2, home:"Team Beta",   away:"Team C",     round:"Round 1", venue:"Kasarani",         date:"Jun 8, 17:00",  status:"Completed", hs:2,  as:0  },
      { id:3, home:"Team D",      away:"Nairobi FC", round:"Round 2", venue:"Nairobi Stadium", date:"Jun 15, 15:00", status:"Live",      hs:1,  as:2  },
      { id:4, home:"Team Alpha",  away:"Team Beta",  round:"Round 2", venue:"Kasarani",         date:"Jun 15, 17:00", status:"Scheduled", hs:0,  as:0  },
      { id:5, home:"Nairobi FC",  away:"Team C",     round:"Round 3", venue:"Nairobi Stadium", date:"Jun 22, 15:00", status:"Scheduled", hs:0,  as:0  },
    ],
    "2": [],
    "3": [],
  };

  const mockAdmins = [
    { id:"a1", name:"Super Administrator", email:"superadmin@progame.com", role:"super_admin",  is_active:true,  is_online:true,  last_login:"Mar 17 · 08:00", last_seen:"just now",     locked:false, created_at:"Jan 1, 2025"  },
    { id:"a2", name:"GameDesk Admin",      email:"gamedesk254@gmail.com",  role:"admin",        is_active:true,  is_online:false, last_login:"Mar 10 · 14:00", last_seen:"Mar 10 · 16:00",locked:false, created_at:"Jan 15, 2025" },
    { id:"a3", name:"Coach Kamau",         email:"kamau@nairobifc.co.ke",  role:"team_manager", is_active:true,  is_online:false, last_login:"Mar 9 · 11:00",  last_seen:"Mar 9 · 12:00", locked:false, created_at:"Mar 1, 2025"  },
  ];

  const mockDisciplinary = [
    { id:1, player:"Player 11", team:"Nairobi FC", match:"Match 3", sanction:"Red Card",    suspension_games:1, status:"Pending",           reported_by:"John Mwangi" },
    { id:2, player:"Player 7",  team:"Team Beta",  match:"Match 1", sanction:"Fine",        suspension_games:0, status:"Hearing Scheduled",  reported_by:"Mary Akinyi"  },
    { id:3, player:"Player 5",  team:"Nairobi FC", match:"Match 3", sanction:"Yellow Card", suspension_games:0, status:"Resolved",           reported_by:"John Mwangi" },
  ];

  // ── SHARED COMPONENTS ──────────────────────────────────────────────────────
  const StatusBadge = ({ status }) => {
    const map = {
      "Active":            { bg:"rgba(0,230,118,0.12)",  color:"#00E676" },
      "Approved":          { bg:"rgba(0,230,118,0.12)",  color:"#00E676" },
      "Resolved":          { bg:"rgba(0,230,118,0.12)",  color:"#00E676" },
      "Registered":        { bg:"rgba(0,230,118,0.12)",  color:"#00E676" },
      "Draft":             { bg:"rgba(107,122,153,0.12)",color:"#6B7A99" },
      "Completed":         { bg:"rgba(107,122,153,0.12)",color:"#6B7A99" },
      "Inactive":          { bg:"rgba(255,69,96,0.12)",  color:"#FF4560" },
      "Incomplete":        { bg:"rgba(255,69,96,0.12)",  color:"#FF4560" },
      "Rejected":          { bg:"rgba(255,69,96,0.12)",  color:"#FF4560" },
      "Registration":      { bg:"rgba(0,212,255,0.12)",  color:"#00D4FF" },
      "Scheduled":         { bg:"rgba(0,212,255,0.12)",  color:"#00D4FF" },
      "Pending":           { bg:"rgba(255,184,0,0.12)",  color:"#FFB800" },
      "Hearing Scheduled": { bg:"rgba(167,139,250,0.12)",color:"#A78BFA" },
      "Live":              { bg:"rgba(255,69,96,0.15)",  color:"#FF4560" },
    };
    const s = map[status] || { bg:"rgba(107,122,153,0.12)", color:"#6B7A99" };
    return (
      <span style={{ padding:"3px 10px",borderRadius:4,fontSize:11,fontWeight:700,background:s.bg,color:s.color,fontFamily:"'JetBrains Mono'",letterSpacing:"0.04em",whiteSpace:"nowrap" }}>
        {status === "Live" && <span style={{ marginRight:4,display:"inline-block",width:6,height:6,borderRadius:"50%",background:"#FF4560",verticalAlign:"middle" }}/>}
        {status}
      </span>
    );
  };

  const THead = ({ cols, headers }) => (
    <div style={{ display:"grid",gridTemplateColumns:cols,padding:"0 16px",height:40,alignItems:"center",background:COLORS.surfaceAlt,borderBottom:`1px solid ${COLORS.border}`,borderRadius:"10px 10px 0 0" }}>
      {headers.map(h => <span key={h} style={{ fontSize:11,color:COLORS.textMuted,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",fontFamily:"'JetBrains Mono'" }}>{h}</span>)}
    </div>
  );

  const cell = (content) => (
    <span style={{ fontSize:13,color:COLORS.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{content}</span>
  );

  const ActionBtn = ({ label, color, onClick }) => (
    <button onClick={e => { e.stopPropagation(); if(onClick) onClick(); }}
      style={{ padding:"4px 10px",borderRadius:5,border:`1px solid ${color||COLORS.border}`,background:"transparent",color:color||COLORS.textMuted,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"'DM Sans'",transition:"all 0.15s" }}
      onMouseEnter={e => e.currentTarget.style.background=`${color||COLORS.border}20`}
      onMouseLeave={e => e.currentTarget.style.background="transparent"}
    >{label}</button>
  );

  const Field = ({ label, type="text", value, placeholder, options }) => (
    <div style={{ marginBottom:14 }}>
      <label style={{ display:"block",fontSize:11,color:COLORS.textMuted,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",fontFamily:"'JetBrains Mono'",marginBottom:6 }}>{label}</label>
      {options ? (
        <select defaultValue={value} style={{ width:"100%",padding:"10px 12px",background:COLORS.surfaceAlt,border:`1px solid ${COLORS.border}`,borderRadius:8,color:COLORS.text,fontSize:13,fontFamily:"'DM Sans'",outline:"none" }}>
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <input type={type} defaultValue={value} placeholder={placeholder}
          style={{ width:"100%",padding:"10px 12px",background:COLORS.surfaceAlt,border:`1px solid ${COLORS.border}`,borderRadius:8,color:COLORS.text,fontSize:13,fontFamily:"'DM Sans'",outline:"none",boxSizing:"border-box" }}
          onFocus={e => e.target.style.borderColor=COLORS.accent}
          onBlur={e => e.target.style.borderColor=COLORS.border}
        />
      )}
    </div>
  );

  const DetailRow = ({ label, value, valueColor }) => (
    <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:`1px solid ${COLORS.border}` }}>
      <span style={{ fontSize:12,color:COLORS.textMuted,fontFamily:"'JetBrains Mono'",letterSpacing:"0.04em" }}>{label}</span>
      <span style={{ fontSize:13,color:valueColor||COLORS.text,fontWeight:600 }}>{value||"—"}</span>
    </div>
  );

  const SlidePanel = ({ title, onClose, children }) => (
    <>
      <div onClick={onClose} style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",zIndex:200,backdropFilter:"blur(2px)" }}/>
      <div style={{ position:"fixed",top:0,right:0,bottom:0,width:"42%",minWidth:400,background:COLORS.surface,borderLeft:`1px solid ${COLORS.border}`,zIndex:201,display:"flex",flexDirection:"column",animation:"slide-in-right 0.3s ease forwards",overflowY:"auto" }}>
        <div style={{ padding:"20px 24px",borderBottom:`1px solid ${COLORS.border}`,display:"flex",justifyContent:"space-between",alignItems:"center",flexShrink:0 }}>
          <h3 style={{ fontFamily:"'Bebas Neue'",fontSize:20,letterSpacing:2,color:COLORS.text }}>{title}</h3>
          <button onClick={onClose} style={{ background:"none",border:"none",cursor:"pointer" }}><Icon name="close" size={20} color={COLORS.textMuted}/></button>
        </div>
        <div style={{ padding:24,flex:1 }}>{children}</div>
      </div>
    </>
  );

  // ── TOURNAMENT ADD FORM ────────────────────────────────────────────────────
  const TournamentAddForm = ({ onClose }) => (
    <SlidePanel title="NEW TOURNAMENT" onClose={onClose}>
      <Field label="Tournament Name" placeholder="e.g. Nairobi Premier League 2025"/>
      <Field label="Sport" options={["Football","Basketball","Rugby","Athletics"]}/>
      <Field label="Format" options={["League","Knockout","Group+Knockout","Round-Robin"]}/>
      <Field label="Status" options={["Draft","Registration","Active"]}/>
      <Field label="Start Date" type="date"/>
      <Field label="End Date" type="date"/>
      <Field label="Location" placeholder="City, Country"/>
      <Field label="Max Teams" type="number" placeholder="16"/>
      <div style={{ display:"flex",gap:10,marginTop:24 }}>
        <button className="btn-primary" style={{ flex:1 }}>Create Tournament</button>
        <button className="btn-ghost" onClick={onClose} style={{ flex:1 }}>Cancel</button>
      </div>
    </SlidePanel>
  );

  // ── TEAM DETAIL PANEL ──────────────────────────────────────────────────────
  const TeamDetailPanel = ({ team, onClose }) => {
    const players = mockPlayersByTeam[team.id] || [];
    return (
      <SlidePanel title={team.name.toUpperCase()} onClose={onClose}>
        <div style={{ fontSize:11,color:COLORS.textMuted,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",fontFamily:"'JetBrains Mono'",marginBottom:8 }}>Team info</div>
        <DetailRow label="Status" value={<StatusBadge status={team.status}/>}/>
        <DetailRow label="Clearance" value={<StatusBadge status={team.clearance}/>}/>
        <DetailRow label="Registered by" value={team.registered_by}/>
        <DetailRow label="Registered" value={team.registered_at}/>

        <div style={{ fontSize:11,color:COLORS.textMuted,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",fontFamily:"'JetBrains Mono'",margin:"16px 0 8px" }}>Team officials</div>
        <DetailRow label="Head Coach" value={team.coach}/>
        <DetailRow label="Team Manager" value={team.manager}/>
        <DetailRow label="Doctor / Physio" value={team.doctor}/>

        <div style={{ fontSize:11,color:COLORS.textMuted,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",fontFamily:"'JetBrains Mono'",margin:"16px 0 8px" }}>Players ({team.players})</div>
        {players.map((p,i) => (
          <div key={p.id} style={{ display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:`1px solid ${COLORS.border}` }}>
            <div style={{ width:34,height:34,borderRadius:8,background:"rgba(0,212,255,0.12)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:COLORS.accent,fontFamily:"'JetBrains Mono'",flexShrink:0 }}>
              {p.jersey}
            </div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:13,fontWeight:600,color:COLORS.text }}>{p.name}</div>
              <div style={{ fontSize:11,color:COLORS.textMuted }}>{p.position}</div>
            </div>
            <div style={{ textAlign:"right" }}>
              <div style={{ fontSize:11,color:COLORS.textMuted }}>DOB: {p.dob}</div>
              <div style={{ fontSize:11,color:COLORS.textDim,fontFamily:"'JetBrains Mono'" }}>ID: {p.id_number}</div>
            </div>
          </div>
        ))}
        {team.players > players.length && (
          <div style={{ textAlign:"center",padding:"10px 0",fontSize:12,color:COLORS.textMuted }}>+ {team.players - players.length} more players</div>
        )}
        <div style={{ display:"flex",gap:8,marginTop:20 }}>
          {team.clearance !== "Approved" && (
            <button className="btn-primary" style={{ flex:1,background:"rgba(0,230,118,0.15)",border:`1px solid ${COLORS.accentGreen}`,color:COLORS.accentGreen }}>✓ Approve Team</button>
          )}
          <button className="btn-ghost" style={{ flex:1,color:COLORS.accentRed,borderColor:COLORS.accentRed }}>✕ Reject</button>
        </div>
      </SlidePanel>
    );
  };

  // ══════════════════════════════════════════════════════════════════════════
  // ADMIN: OVERVIEW (empty state OR tournament cards)
  // ══════════════════════════════════════════════════════════════════════════
  const AdminOverview = () => {
    if (!hasActiveTournaments) {
      return (
        <div className="animate-in" style={{ display:"flex",alignItems:"center",justifyContent:"center",minHeight:"60vh" }}>
          <div style={{ textAlign:"center",maxWidth:420 }}>
            <div style={{ width:72,height:72,borderRadius:18,background:`rgba(0,212,255,0.12)`,border:`1px solid rgba(0,212,255,0.2)`,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 20px",fontSize:32 }}>🏆</div>
            <h2 style={{ fontFamily:"'Bebas Neue'",fontSize:32,letterSpacing:3,color:COLORS.text,marginBottom:10 }}>WELCOME TO PROGAME</h2>
            <p style={{ fontSize:14,color:COLORS.textMuted,lineHeight:1.7,marginBottom:28 }}>No tournaments yet. Create your first tournament to get started — you can then register teams, schedule matches and track results.</p>
            <button className="btn-primary glow-accent" onClick={() => openPanel("tournament","add")} style={{ padding:"16px 40px",fontSize:16,display:"inline-flex",alignItems:"center",gap:10 }}>
              <Icon name="plus" size={18} color={COLORS.bg}/> Create your first tournament
            </button>
            <p style={{ fontSize:12,color:COLORS.textDim,marginTop:16 }}>Or use the Tournaments tab in the sidebar</p>
          </div>
          {slidePanel==="add" && panelType==="tournament" && <TournamentAddForm onClose={closePanel}/>}
        </div>
      );
    }

    const pendingTeams = Object.values(mockTeamsByTournament).flat().filter(t => t.clearance === "Pending");

    return (
      <div className="animate-in">
        <div style={{ marginBottom:20 }}>
          <h2 style={{ fontFamily:"'Bebas Neue'",fontSize:32,letterSpacing:3,color:COLORS.text }}>DASHBOARD</h2>
          <p style={{ fontSize:13,color:COLORS.textMuted }}>Welcome back, {user?.name||"Admin"} · {new Date().toLocaleDateString("en-GB",{weekday:"long",year:"numeric",month:"long",day:"numeric"})}</p>
        </div>

        {/* Pending approval alert */}
        {pendingTeams.length > 0 && (
          <div style={{ padding:"12px 18px",background:"rgba(255,184,0,0.08)",border:`1px solid rgba(255,184,0,0.25)`,borderRadius:10,marginBottom:16,display:"flex",justifyContent:"space-between",alignItems:"center" }}>
            <div style={{ display:"flex",alignItems:"center",gap:10 }}>
              <span style={{ width:8,height:8,borderRadius:"50%",background:COLORS.accentGold,display:"inline-block",animation:"pulse-dot 1.5s infinite" }}/>
              <span style={{ fontSize:13,color:COLORS.accentGold,fontWeight:600 }}>{pendingTeams.length} team registration{pendingTeams.length>1?"s":""} pending approval</span>
            </div>
            <button onClick={() => setActivePage("tournaments")} style={{ padding:"5px 14px",borderRadius:6,border:`1px solid ${COLORS.accentGold}`,background:"transparent",color:COLORS.accentGold,fontSize:12,cursor:"pointer",fontFamily:"'DM Sans'" }}>Review →</button>
          </div>
        )}

        {/* Tournament cards */}
        <div style={{ fontSize:11,color:COLORS.textMuted,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",fontFamily:"'JetBrains Mono'",marginBottom:10 }}>Your tournaments — click to open</div>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:12,marginBottom:20 }}>
          {mockTournaments.map((t,i) => (
            <div key={t.id} className="card" onClick={() => openTournament(t)}
              style={{ cursor:"pointer",padding:"18px 20px",borderLeft:`3px solid ${t.status==="Active"?COLORS.accent:t.status==="Registration"?COLORS.accentGold:COLORS.border}`,transition:"all 0.15s" }}
              onMouseEnter={e => e.currentTarget.style.background=COLORS.surfaceAlt}
              onMouseLeave={e => e.currentTarget.style.background=COLORS.surface}>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12 }}>
                <div>
                  <div style={{ fontSize:14,fontWeight:700,color:COLORS.text,marginBottom:3 }}>{t.name}</div>
                  <div style={{ fontSize:11,color:COLORS.textMuted }}>{t.sport} · {t.location}</div>
                </div>
                <StatusBadge status={t.status}/>
              </div>
              <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:12 }}>
                {[
                  { label:"Teams",   value:t.teams,   color:COLORS.accent      },
                  { label:"Players", value:t.players, color:COLORS.accentGreen  },
                  { label:"Matches", value:t.matches, color:COLORS.accentGold   },
                ].map((s,j) => (
                  <div key={j} style={{ background:COLORS.surfaceAlt,borderRadius:7,padding:"8px 10px",textAlign:"center" }}>
                    <div style={{ fontFamily:"'Bebas Neue'",fontSize:22,color:s.color,letterSpacing:1 }}>{s.value}</div>
                    <div style={{ fontSize:10,color:COLORS.textMuted }}>{s.label}</div>
                  </div>
                ))}
              </div>
              {t.live > 0 && (
                <div style={{ display:"flex",alignItems:"center",gap:6,fontSize:11,color:COLORS.accentRed }}>
                  <span style={{ width:6,height:6,borderRadius:"50%",background:COLORS.accentRed,display:"inline-block",animation:"pulse-dot 1.5s infinite" }}/>
                  {t.live} live match{t.live>1?"es":""}
                </div>
              )}
              {t.live === 0 && (
                <div style={{ fontSize:11,color:COLORS.textDim }}>Click to open tournament →</div>
              )}
            </div>
          ))}

          {/* Add new tournament card */}
          <div className="card" onClick={() => openPanel("tournament","add")}
            style={{ cursor:"pointer",padding:"18px 20px",border:`1px dashed ${COLORS.border}`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:10,minHeight:140,transition:"all 0.15s" }}
            onMouseEnter={e => { e.currentTarget.style.borderColor=COLORS.accent; e.currentTarget.style.background="rgba(0,212,255,0.04)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor=COLORS.border; e.currentTarget.style.background="transparent"; }}>
            <div style={{ width:40,height:40,borderRadius:10,background:"rgba(0,212,255,0.1)",display:"flex",alignItems:"center",justifyContent:"center" }}>
              <Icon name="plus" size={20} color={COLORS.accent}/>
            </div>
            <div style={{ fontSize:13,color:COLORS.textMuted,fontWeight:600 }}>New tournament</div>
          </div>
        </div>

        {/* Quick actions */}
        <div style={{ fontSize:11,color:COLORS.textMuted,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",fontFamily:"'JetBrains Mono'",marginBottom:10 }}>Quick actions</div>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10 }}>
          {[
            { label:"Register team",    icon:"team",     color:COLORS.accentGreen, action:() => setActivePage("teams")        },
            { label:"Schedule match",   icon:"match",    color:COLORS.accentGold,  action:() => setActivePage("matches")      },
            { label:"Report incident",  icon:"alert",    color:COLORS.accentRed,   action:() => setActivePage("disciplinary") },
            { label:"View all teams",   icon:"users",    color:"#A78BFA",           action:() => setActivePage("teams")        },
          ].map((a,i) => (
            <button key={i} onClick={a.action} style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:8,padding:"14px 10px",borderRadius:10,border:`1px solid ${COLORS.border}`,background:"transparent",color:COLORS.text,cursor:"pointer",fontFamily:"'DM Sans'",fontSize:12,fontWeight:500,transition:"all 0.15s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor=a.color; e.currentTarget.style.background=`${a.color}10`; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor=COLORS.border; e.currentTarget.style.background="transparent"; }}>
              <div style={{ width:32,height:32,borderRadius:8,background:`${a.color}18`,display:"flex",alignItems:"center",justifyContent:"center" }}>
                <Icon name={a.icon} size={16} color={a.color}/>
              </div>
              {a.label}
            </button>
          ))}
        </div>
        {slidePanel==="add" && panelType==="tournament" && <TournamentAddForm onClose={closePanel}/>}
      </div>
    );
  };

  // ══════════════════════════════════════════════════════════════════════════
  // TOURNAMENT DETAIL (with left sub-menu)
  // ══════════════════════════════════════════════════════════════════════════


  // ══════════════════════════════════════════════════════════════════════════
  // ADMIN: TOURNAMENTS LIST PAGE
  // ══════════════════════════════════════════════════════════════════════════
  const AdminTournamentsPage = () => {
    if (activeTournament) return <TournamentDetail tourn={activeTournament}/>;
    return (
      <div className="animate-in">
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:24 }}>
          <div>
            <h2 style={{ fontFamily:"'Bebas Neue'",fontSize:32,letterSpacing:3,color:COLORS.text,marginBottom:4 }}>TOURNAMENTS</h2>
            <p style={{ fontSize:13,color:COLORS.textMuted }}>{mockTournaments.length} tournaments · click to open</p>
          </div>
          <button className="btn-primary" onClick={() => openPanel("tournament","add")} style={{ display:"flex",alignItems:"center",gap:8,padding:"10px 20px" }}>
            <Icon name="plus" size={15} color={COLORS.bg}/> New Tournament
          </button>
        </div>
        <div className="card" style={{ overflow:"hidden" }}>
          <THead cols="1fr 90px 110px 90px 90px 60px 60px 70px" headers={["Name","Sport","Status","Start","End","Teams","Matches","Open"]}/>
          {mockTournaments.map((t,i) => (
            <div key={t.id} onClick={() => openTournament(t)} style={{ display:"grid",gridTemplateColumns:"1fr 90px 110px 90px 90px 60px 60px 70px",alignItems:"center",padding:"0 16px",height:56,borderBottom:`1px solid ${COLORS.border}`,cursor:"pointer",background:i%2===0?"transparent":COLORS.surfaceAlt,transition:"background 0.15s" }}
              onMouseEnter={e => e.currentTarget.style.background="rgba(0,212,255,0.04)"}
              onMouseLeave={e => e.currentTarget.style.background=i%2===0?"transparent":COLORS.surfaceAlt}>
              <div>
                <div style={{ fontSize:13,fontWeight:600,color:COLORS.text }}>{t.name}</div>
                <div style={{ fontSize:11,color:COLORS.textMuted }}>{t.location}</div>
              </div>
              {cell(t.sport)}
              <StatusBadge status={t.status}/>
              {cell(t.start_date)}
              {cell(t.end_date)}
              <span style={{ fontFamily:"'Bebas Neue'",fontSize:20,color:COLORS.accent,letterSpacing:1 }}>{t.teams}</span>
              <span style={{ fontFamily:"'Bebas Neue'",fontSize:20,color:COLORS.accentGold,letterSpacing:1 }}>{t.matches}</span>
              <ActionBtn label="Open →" color={COLORS.accent} onClick={() => openTournament(t)}/>
            </div>
          ))}
        </div>
        {slidePanel==="add" && panelType==="tournament" && <TournamentAddForm onClose={closePanel}/>}
      </div>
    );
  };

  // ══════════════════════════════════════════════════════════════════════════
  // ADMIN: TEAMS PAGE (dropdown selector)
  // ══════════════════════════════════════════════════════════════════════════
  const AdminTeamsPage = () => {
    const teams = mockTeamsByTournament[selectedTournForTeams] || [];
    const tourn = mockTournaments.find(t => t.id === selectedTournForTeams);
    return (
      <div className="animate-in">
        <div style={{ marginBottom:24 }}>
          <h2 style={{ fontFamily:"'Bebas Neue'",fontSize:32,letterSpacing:3,color:COLORS.text,marginBottom:4 }}>TEAMS</h2>
          <p style={{ fontSize:13,color:COLORS.textMuted }}>Select a tournament to view its teams</p>
        </div>
        <div style={{ marginBottom:20 }}>
          <label style={{ display:"block",fontSize:11,color:COLORS.textMuted,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",fontFamily:"'JetBrains Mono'",marginBottom:8 }}>Select Tournament</label>
          <select value={selectedTournForTeams} onChange={e => setSelectedTournForTeams(e.target.value)}
            style={{ padding:"10px 14px",background:COLORS.surfaceAlt,border:`1px solid ${COLORS.border}`,borderRadius:8,color:COLORS.text,fontSize:13,fontFamily:"'DM Sans'",outline:"none",minWidth:360,cursor:"pointer" }}>
            {mockTournaments.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
        {tourn && (
          <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:14 }}>
            <span style={{ fontSize:14,fontWeight:700,color:COLORS.text }}>{tourn.name}</span>
            <StatusBadge status={tourn.status}/>
            <span style={{ fontSize:12,color:COLORS.textMuted }}>— {teams.length} team{teams.length!==1?"s":""}</span>
          </div>
        )}
        <div className="card" style={{ overflow:"hidden" }}>
          <THead cols="1fr 70px 120px 110px 140px" headers={["Team","Players","Registered by","Clearance","Actions"]}/>
          {teams.map((t,i) => (
            <div key={t.id} style={{ display:"grid",gridTemplateColumns:"1fr 70px 120px 110px 140px",alignItems:"center",padding:"0 16px",height:56,borderBottom:`1px solid ${COLORS.border}`,background:t.clearance==="Pending"?"rgba(255,184,0,0.04)":i%2===0?"transparent":COLORS.surfaceAlt,borderLeft:t.clearance==="Pending"?`3px solid ${COLORS.accentGold}`:"3px solid transparent" }}>
              <div>
                <div style={{ fontSize:13,fontWeight:600,color:COLORS.text }}>{t.name}</div>
                <div style={{ fontSize:11,color:COLORS.textMuted }}>{t.coach} · {t.registered_at}</div>
              </div>
              <span style={{ fontFamily:"'Bebas Neue'",fontSize:20,color:COLORS.accent,letterSpacing:1 }}>{t.players}</span>
              <span style={{ fontSize:12,color:COLORS.textMuted }}>{t.registered_by}</span>
              <StatusBadge status={t.clearance}/>
              <div style={{ display:"flex",gap:5 }}>
                <ActionBtn label="View" color={COLORS.accent} onClick={() => openPanel("team","detail",t)}/>
                {t.clearance !== "Approved" && <ActionBtn label="Approve" color={COLORS.accentGreen} onClick={() => {}}/>}
              </div>
            </div>
          ))}
          {teams.length === 0 && (
            <div style={{ textAlign:"center",padding:"40px",color:COLORS.textMuted,fontSize:13 }}>No teams registered for this tournament yet.</div>
          )}
        </div>
        {slidePanel==="detail" && panelType==="team" && selectedItem && <TeamDetailPanel team={selectedItem} onClose={closePanel}/>}
      </div>
    );
  };

  // ══════════════════════════════════════════════════════════════════════════
  // ADMIN: MATCHES PAGE
  // ══════════════════════════════════════════════════════════════════════════
  const AdminMatchesPage = () => {
    const allMatches = Object.values(mockMatchesByTournament).flat();
    return (
      <div className="animate-in">
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:24 }}>
          <div>
            <h2 style={{ fontFamily:"'Bebas Neue'",fontSize:32,letterSpacing:3,color:COLORS.text,marginBottom:4 }}>MATCHES</h2>
            <p style={{ fontSize:13,color:COLORS.textMuted }}>{allMatches.length} matches across all tournaments</p>
          </div>
        </div>
        <div className="card" style={{ overflow:"hidden" }}>
          <THead cols="1fr 80px 120px 140px 100px 80px" headers={["Teams","Round","Tournament","Date","Status","Score"]}/>
          {allMatches.map((m,i) => (
            <div key={m.id} onClick={() => openPanel("match","detail",m)} style={{ display:"grid",gridTemplateColumns:"1fr 80px 120px 140px 100px 80px",alignItems:"center",padding:"0 16px",height:52,borderBottom:`1px solid ${COLORS.border}`,cursor:"pointer",background:m.status==="Live"?"rgba(255,69,96,0.06)":i%2===0?"transparent":COLORS.surfaceAlt,borderLeft:m.status==="Live"?`3px solid ${COLORS.accentRed}`:"3px solid transparent" }}
              onMouseEnter={e => e.currentTarget.style.background="rgba(0,212,255,0.04)"}
              onMouseLeave={e => e.currentTarget.style.background=m.status==="Live"?"rgba(255,69,96,0.06)":i%2===0?"transparent":COLORS.surfaceAlt}>
              <div style={{ fontSize:13,fontWeight:600,color:COLORS.text }}>{m.home} <span style={{ color:COLORS.textMuted,fontWeight:400 }}>vs</span> {m.away}</div>
              {cell(m.round)}
              {cell("Nairobi Premier")}
              {cell(m.date)}
              <StatusBadge status={m.status}/>
              <span style={{ fontFamily:"'Bebas Neue'",fontSize:18,color:m.status==="Live"?COLORS.accentRed:COLORS.text,letterSpacing:2 }}>{m.status!=="Scheduled"?`${m.hs}–${m.as}`:"—"}</span>
            </div>
          ))}
        </div>
        {slidePanel==="detail" && panelType==="match" && selectedItem && (
          <SlidePanel title="MATCH DETAILS" onClose={closePanel}>
            <DetailRow label="Home" value={selectedItem.home}/>
            <DetailRow label="Away" value={selectedItem.away}/>
            <DetailRow label="Round" value={selectedItem.round}/>
            <DetailRow label="Venue" value={selectedItem.venue}/>
            <DetailRow label="Date" value={selectedItem.date}/>
            <DetailRow label="Status" value={<StatusBadge status={selectedItem.status}/>}/>
            {selectedItem.status !== "Completed" && (
              <div style={{ marginTop:16 }}>
                <div style={{ fontSize:11,color:COLORS.textMuted,fontFamily:"'JetBrains Mono'",textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:8 }}>Update Score</div>
                <div style={{ display:"flex",gap:8,alignItems:"center" }}>
                  <input type="number" min="0" placeholder="0" style={{ width:52,padding:"8px",textAlign:"center",background:COLORS.surfaceAlt,border:`1px solid ${COLORS.border}`,borderRadius:6,color:COLORS.text,fontFamily:"'Bebas Neue'",fontSize:20,outline:"none" }}/>
                  <span style={{ color:COLORS.textMuted }}>–</span>
                  <input type="number" min="0" placeholder="0" style={{ width:52,padding:"8px",textAlign:"center",background:COLORS.surfaceAlt,border:`1px solid ${COLORS.border}`,borderRadius:6,color:COLORS.text,fontFamily:"'Bebas Neue'",fontSize:20,outline:"none" }}/>
                  <button className="btn-primary" style={{ flex:1,padding:"8px" }}>Update Score</button>
                </div>
              </div>
            )}
          </SlidePanel>
        )}
      </div>
    );
  };

  // ══════════════════════════════════════════════════════════════════════════
  // DISCIPLINARY PAGE (shared)
  // ══════════════════════════════════════════════════════════════════════════
  const DisciplinaryPage = () => (
    <div className="animate-in">
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:24 }}>
        <div>
          <h2 style={{ fontFamily:"'Bebas Neue'",fontSize:32,letterSpacing:3,color:COLORS.text,marginBottom:4 }}>DISCIPLINARY</h2>
          <p style={{ fontSize:13,color:COLORS.textMuted }}>{mockDisciplinary.length} cases · {mockDisciplinary.filter(d=>d.status!=="Resolved").length} open</p>
        </div>
        <button className="btn-primary" onClick={() => openPanel("disciplinary","add")} style={{ display:"flex",alignItems:"center",gap:8,padding:"10px 20px" }}>
          <Icon name="plus" size={15} color={COLORS.bg}/> Report Incident
        </button>
      </div>
      <div className="card" style={{ overflow:"hidden" }}>
        <THead cols="1fr 1fr 90px 100px 80px 120px" headers={["Player","Team","Sanction","Status","Games","Reported By"]}/>
        {mockDisciplinary.map((d,i) => (
          <div key={d.id} onClick={() => openPanel("disciplinary","detail",d)} style={{ display:"grid",gridTemplateColumns:"1fr 1fr 90px 100px 80px 120px",alignItems:"center",padding:"0 16px",height:52,borderBottom:`1px solid ${COLORS.border}`,cursor:"pointer",background:i%2===0?"transparent":COLORS.surfaceAlt }}
            onMouseEnter={e => e.currentTarget.style.background="rgba(0,212,255,0.04)"}
            onMouseLeave={e => e.currentTarget.style.background=i%2===0?"transparent":COLORS.surfaceAlt}>
            <span style={{ fontSize:13,fontWeight:600,color:COLORS.text }}>{d.player}</span>
            {cell(d.team)}
            <span style={{ fontSize:12,color:d.sanction==="Red Card"?COLORS.accentRed:d.sanction==="Yellow Card"?COLORS.accentGold:COLORS.textMuted,fontWeight:700 }}>{d.sanction}</span>
            <StatusBadge status={d.status}/>
            {cell(d.suspension_games>0?`${d.suspension_games} game${d.suspension_games>1?"s":""}`:"—")}
            {cell(d.reported_by)}
          </div>
        ))}
      </div>
      {slidePanel && panelType==="disciplinary" && (
        <SlidePanel title={slidePanel==="add"?"REPORT INCIDENT":"DISCIPLINARY CASE"} onClose={closePanel}>
          {slidePanel==="add" ? (
            <>
              <Field label="Sanction Type" options={["Yellow Card","Red Card","Violent Conduct","Fine","Suspension","Other"]}/>
              <Field label="Player Name" placeholder="Player full name"/>
              <Field label="Team" options={Object.values(mockTeamsByTournament).flat().map(t=>t.name)}/>
              <Field label="Match" placeholder="Match reference"/>
              <Field label="Suspension Games" type="number" placeholder="0"/>
              <Field label="Hearing Date" type="date"/>
              <div style={{ marginBottom:14 }}>
                <label style={{ display:"block",fontSize:11,color:COLORS.textMuted,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",fontFamily:"'JetBrains Mono'",marginBottom:6 }}>Description</label>
                <textarea placeholder="Describe the incident..." rows={4} style={{ width:"100%",padding:"10px 12px",background:COLORS.surfaceAlt,border:`1px solid ${COLORS.border}`,borderRadius:8,color:COLORS.text,fontSize:13,fontFamily:"'DM Sans'",outline:"none",resize:"vertical",boxSizing:"border-box" }}></textarea>
              </div>
              <div style={{ display:"flex",gap:10,marginTop:8 }}>
                <button className="btn-primary" style={{ flex:1 }}>Submit Report</button>
                <button className="btn-ghost" onClick={closePanel} style={{ flex:1 }}>Cancel</button>
              </div>
            </>
          ) : selectedItem && (
            <>
              <DetailRow label="Player" value={selectedItem.player}/>
              <DetailRow label="Team" value={selectedItem.team}/>
              <DetailRow label="Match" value={selectedItem.match}/>
              <DetailRow label="Sanction" value={selectedItem.sanction} valueColor={selectedItem.sanction==="Red Card"?COLORS.accentRed:COLORS.accentGold}/>
              <DetailRow label="Suspension" value={selectedItem.suspension_games>0?`${selectedItem.suspension_games} games`:"None"}/>
              <DetailRow label="Status" value={<StatusBadge status={selectedItem.status}/>}/>
              <DetailRow label="Reported By" value={selectedItem.reported_by}/>
              {selectedItem.status!=="Resolved" && (
                <button className="btn-primary" style={{ width:"100%",marginTop:20 }}>Mark as Resolved</button>
              )}
            </>
          )}
        </SlidePanel>
      )}
    </div>
  );

  // ══════════════════════════════════════════════════════════════════════════
  // SUPER ADMIN: OVERVIEW
  // ══════════════════════════════════════════════════════════════════════════
  const SuperAdminOverview = () => {
    const totalTeams   = mockTournaments.reduce((s,t)=>s+t.teams,0);
    const totalPlayers = mockTournaments.reduce((s,t)=>s+t.players,0);
    const totalDisc    = mockTournaments.reduce((s,t)=>s+t.disciplinary,0);
    const onlineCount  = mockAdmins.filter(a=>a.is_online).length;
    const offlineCount = mockAdmins.filter(a=>!a.is_online).length;
    return (
      <div className="animate-in">
        <div style={{ marginBottom:24 }}>
          <h2 style={{ fontFamily:"'Bebas Neue'",fontSize:32,letterSpacing:3,color:COLORS.text }}>SUPER ADMIN DASHBOARD</h2>
          <p style={{ fontSize:13,color:COLORS.textMuted }}>System-wide overview · {new Date().toLocaleDateString("en-GB",{weekday:"long",year:"numeric",month:"long",day:"numeric"})}</p>
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:24 }}>
          {[
            { label:"Total teams",        value:totalTeams,        sub:"across all tournaments",                   color:COLORS.accent,      icon:"team"  },
            { label:"Players registered", value:totalPlayers,      sub:"across all tournaments",                   color:COLORS.accentGreen, icon:"users" },
            { label:"Disciplinary issues",value:totalDisc,         sub:`${totalDisc-1} pending · 1 resolved`,      color:COLORS.accentRed,   icon:"alert" },
            { label:"Total admins",       value:mockAdmins.length, sub:`${onlineCount} online · ${offlineCount} offline`, color:"#A78BFA", icon:"users" },
          ].map((k,i) => (
            <div key={i} className="card" style={{ padding:"18px 20px",display:"flex",gap:14,alignItems:"flex-start" }}>
              <div style={{ width:40,height:40,borderRadius:10,background:`${k.color}18`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                <Icon name={k.icon} size={18} color={k.color}/>
              </div>
              <div style={{ flex:1,minWidth:0 }}>
                <div style={{ fontSize:11,color:COLORS.textMuted,marginBottom:4 }}>{k.label}</div>
                <div style={{ fontFamily:"'Bebas Neue'",fontSize:28,color:k.color,letterSpacing:2,lineHeight:1 }}>{k.value}</div>
                <div style={{ fontSize:11,color:COLORS.textDim,marginTop:3 }}>{k.sub}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="card" style={{ padding:20 }}>
          <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16 }}>
            <h3 style={{ fontSize:14,fontWeight:700,color:COLORS.text }}>Admins status</h3>
            <div style={{ display:"flex",gap:8 }}>
              <span style={{ padding:"3px 10px",borderRadius:4,fontSize:11,fontWeight:700,background:"rgba(0,230,118,0.12)",color:COLORS.accentGreen,fontFamily:"'JetBrains Mono'" }}>{onlineCount} online</span>
              <span style={{ padding:"3px 10px",borderRadius:4,fontSize:11,fontWeight:700,background:COLORS.surfaceAlt,color:COLORS.textMuted,fontFamily:"'JetBrains Mono'" }}>{offlineCount} offline</span>
            </div>
          </div>
          {mockAdmins.map((a,i) => (
            <div key={i} style={{ display:"flex",alignItems:"center",gap:14,padding:"12px 0",borderBottom:i<mockAdmins.length-1?`1px solid ${COLORS.border}`:"none" }}>
              <div style={{ width:38,height:38,borderRadius:9,background:a.role==="super_admin"?"rgba(167,139,250,0.2)":a.role==="team_manager"?"rgba(255,184,0,0.15)":"rgba(0,212,255,0.15)",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Bebas Neue'",fontSize:18,color:a.role==="super_admin"?"#A78BFA":a.role==="team_manager"?COLORS.accentGold:COLORS.accent,flexShrink:0 }}>
                {a.name[0]}
              </div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13,fontWeight:700,color:COLORS.text }}>{a.name}</div>
                <div style={{ fontSize:11,color:COLORS.textMuted }}>{a.email}</div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ display:"flex",alignItems:"center",gap:5,justifyContent:"flex-end",marginBottom:3 }}>
                  <span style={{ width:8,height:8,borderRadius:"50%",background:a.is_online?COLORS.accentGreen:COLORS.textDim,display:"inline-block",animation:a.is_online?"pulse-dot 2s infinite":"none" }}/>
                  <span style={{ fontSize:12,color:a.is_online?COLORS.accentGreen:COLORS.textMuted,fontWeight:600 }}>{a.is_online?"Online":"Offline"}</span>
                </div>
                <div style={{ fontSize:11,color:COLORS.textDim }}>Last login: {a.last_login}</div>
              </div>
              <div style={{ padding:"3px 9px",borderRadius:4,fontSize:10,fontWeight:700,background:a.role==="super_admin"?"rgba(167,139,250,0.12)":a.role==="team_manager"?"rgba(255,184,0,0.12)":"rgba(0,212,255,0.1)",color:a.role==="super_admin"?"#A78BFA":a.role==="team_manager"?COLORS.accentGold:COLORS.accent,fontFamily:"'JetBrains Mono'",letterSpacing:"0.04em" }}>
                {a.role==="super_admin"?"Super":a.role==="team_manager"?"Team Mgr":"Admin"}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ══════════════════════════════════════════════════════════════════════════
  // SUPER ADMIN: ADMIN MANAGEMENT
  // ══════════════════════════════════════════════════════════════════════════
  const AdminsPage = () => (
    <div className="animate-in">
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:24 }}>
        <div>
          <h2 style={{ fontFamily:"'Bebas Neue'",fontSize:32,letterSpacing:3,color:COLORS.text,marginBottom:4 }}>ADMIN MANAGEMENT</h2>
          <p style={{ fontSize:13,color:COLORS.textMuted }}>{mockAdmins.length} accounts</p>
        </div>
        <button className="btn-primary" onClick={() => openPanel("admin","add")} style={{ display:"flex",alignItems:"center",gap:8,padding:"10px 20px" }}>
          <Icon name="plus" size={15} color={COLORS.bg}/> Create Account
        </button>
      </div>
      <div className="card" style={{ overflow:"hidden" }}>
        <THead cols="1fr 100px 90px 80px 110px 110px 130px" headers={["Email","Role","Status","Online","Last Login","Last Seen","Actions"]}/>
        {mockAdmins.map((a,i) => (
          <div key={a.id} onClick={() => openPanel("admin","detail",a)} style={{ display:"grid",gridTemplateColumns:"1fr 100px 90px 80px 110px 110px 130px",alignItems:"center",padding:"0 16px",height:56,borderBottom:`1px solid ${COLORS.border}`,cursor:"pointer",background:i%2===0?"transparent":COLORS.surfaceAlt }}
            onMouseEnter={e => e.currentTarget.style.background="rgba(0,212,255,0.04)"}
            onMouseLeave={e => e.currentTarget.style.background=i%2===0?"transparent":COLORS.surfaceAlt}>
            <div>
              <div style={{ fontSize:13,fontWeight:600 }}>{a.name}</div>
              <div style={{ fontSize:11,color:COLORS.textMuted }}>{a.email}</div>
            </div>
            <span style={{ padding:"3px 8px",borderRadius:4,fontSize:11,fontWeight:700,background:a.role==="super_admin"?"rgba(167,139,250,0.12)":a.role==="team_manager"?"rgba(255,184,0,0.12)":"rgba(0,212,255,0.1)",color:a.role==="super_admin"?"#A78BFA":a.role==="team_manager"?COLORS.accentGold:COLORS.accent,fontFamily:"'JetBrains Mono'" }}>
              {a.role==="super_admin"?"Super":a.role==="team_manager"?"Mgr":"Admin"}
            </span>
            <StatusBadge status={a.is_active?"Active":"Inactive"}/>
            <div style={{ display:"flex",alignItems:"center",gap:5 }}>
              <span style={{ width:8,height:8,borderRadius:"50%",background:a.is_online?COLORS.accentGreen:COLORS.textDim,display:"inline-block",animation:a.is_online?"pulse-dot 2s infinite":"none" }}/>
              <span style={{ fontSize:12,color:a.is_online?COLORS.accentGreen:COLORS.textMuted }}>{a.is_online?"Online":"Offline"}</span>
            </div>
            {cell(a.last_login||"Never")}
            {cell(a.last_seen||"Never")}
            <div style={{ display:"flex",gap:4 }} onClick={e => e.stopPropagation()}>
              <ActionBtn label={a.is_active?"Deactivate":"Activate"} color={a.is_active?COLORS.accentRed:COLORS.accentGreen} onClick={() => {}}/>
              <ActionBtn label="Reset PW" color={COLORS.accentGold} onClick={() => {}}/>
            </div>
          </div>
        ))}
      </div>
      {slidePanel && panelType==="admin" && (
        <SlidePanel title={slidePanel==="add"?"CREATE ACCOUNT":selectedItem?.name?.toUpperCase()} onClose={closePanel}>
          {slidePanel==="add" ? (
            <>
              <div style={{ padding:"10px 14px",background:"rgba(255,184,0,0.08)",border:`1px solid rgba(255,184,0,0.25)`,borderRadius:8,marginBottom:16,fontSize:12,color:COLORS.accentGold }}>
                ⚠️ Credentials must be delivered verbally.
              </div>
              <Field label="Full Name" placeholder="Admin full name"/>
              <Field label="Email" type="email" placeholder="admin@progame.com"/>
              <Field label="Password" type="password" placeholder="Set initial password"/>
              <Field label="Phone" type="tel" placeholder="+254..."/>
              <Field label="Role" options={["Admin","Super Admin","Team Manager"]}/>
              <div style={{ display:"flex",gap:10,marginTop:24 }}>
                <button className="btn-primary" style={{ flex:1 }}>Create Account</button>
                <button className="btn-ghost" onClick={closePanel} style={{ flex:1 }}>Cancel</button>
              </div>
            </>
          ) : selectedItem && (
            <>
              <DetailRow label="Email" value={selectedItem.email}/>
              <DetailRow label="Role" value={selectedItem.role} valueColor={selectedItem.role==="super_admin"?"#A78BFA":COLORS.accent}/>
              <DetailRow label="Status" value={<StatusBadge status={selectedItem.is_active?"Active":"Inactive"}/>}/>
              <DetailRow label="Online" value={selectedItem.is_online?"🟢 Online":"⚫ Offline"}/>
              <DetailRow label="Last Login" value={selectedItem.last_login||"Never"}/>
              <DetailRow label="Last Seen" value={selectedItem.last_seen||"Never"}/>
              <div style={{ display:"flex",flexDirection:"column",gap:8,marginTop:20 }}>
                <button style={{ padding:"10px",borderRadius:8,border:"none",background:selectedItem.is_active?"rgba(255,69,96,0.15)":"rgba(0,230,118,0.15)",color:selectedItem.is_active?COLORS.accentRed:COLORS.accentGreen,fontFamily:"'DM Sans'",fontWeight:700,cursor:"pointer",fontSize:13 }}>
                  {selectedItem.is_active?"🔴 Deactivate Account":"🟢 Activate Account"}
                </button>
                <button style={{ padding:"10px",borderRadius:8,border:`1px solid ${COLORS.accentGold}`,background:"transparent",color:COLORS.accentGold,fontFamily:"'DM Sans'",fontWeight:700,cursor:"pointer",fontSize:13 }}>
                  🔑 Reset Password (Verbal Delivery)
                </button>
                <button style={{ padding:"10px",borderRadius:8,border:`1px solid ${COLORS.border}`,background:"transparent",color:COLORS.textMuted,fontFamily:"'DM Sans'",fontWeight:700,cursor:"pointer",fontSize:13 }}>
                  🔄 Change Role
                </button>
              </div>
            </>
          )}
        </SlidePanel>
      )}
    </div>
  );

  // ══════════════════════════════════════════════════════════════════════════
  // RENDER ACTIVE PAGE

  const TournamentDetail = ({ tourn, onBack }) => {
    const [activeGroupTab, setActiveGroupTab] = useState("A");
    const [selectedTeam, setSelectedTeam] = useState(null);

    const teams   = mockTeamsByTournament[tourn.id] || [];
    const matches = mockMatchesByTournament[tourn.id] || [];
    const liveMatch = matches.find(m => m.status === "Live");
    const pendingTeams = teams.filter(t => t.clearance === "Pending");

    // ── Mock groups data ──────────────────────────────────────────────────
    const groups = {
      A: {
        standings: [
          { name:"Nairobi FC",  p:3,w:2,d:1,l:0,gf:6,ga:2,pts:7 },
          { name:"Team Alpha",  p:3,w:2,d:0,l:1,gf:5,ga:3,pts:6 },
          { name:"Team Beta",   p:3,w:1,d:1,l:1,gf:4,ga:4,pts:4 },
          { name:"Team C",      p:3,w:0,d:0,l:3,gf:1,ga:7,pts:0 },
        ],
        fixtures: [
          { home:"Nairobi FC",  away:"Team Alpha", hs:2,as:1,status:"Completed",venue:"Nairobi Stad.",  day:"Matchday 1" },
          { home:"Team Beta",   away:"Team C",     hs:2,as:0,status:"Completed",venue:"Kasarani",       day:"Matchday 1" },
          { home:"Team D",      away:"Nairobi FC", hs:1,as:2,status:"Live",     venue:"Nairobi Stad.",  day:"Matchday 2" },
          { home:"Team Alpha",  away:"Team Beta",  hs:0,as:0,status:"Scheduled",venue:"Kasarani",       day:"Matchday 2" },
          { home:"Nairobi FC",  away:"Team C",     hs:0,as:0,status:"Scheduled",venue:"Nairobi Stad.",  day:"Matchday 3" },
          { home:"Team Beta",   away:"Team Alpha", hs:0,as:0,status:"Scheduled",venue:"Kasarani",       day:"Matchday 3" },
        ],
      },
      B: {
        standings: [
          { name:"Team D",  p:3,w:2,d:1,l:0,gf:7,ga:2,pts:7 },
          { name:"Team E",  p:3,w:2,d:0,l:1,gf:6,ga:4,pts:6 },
          { name:"Team F",  p:3,w:1,d:0,l:2,gf:3,ga:5,pts:3 },
          { name:"Team G",  p:3,w:0,d:1,l:2,gf:2,ga:7,pts:1 },
        ],
        fixtures: [
          { home:"Team D",  away:"Team E",  hs:3,as:3,status:"Completed",venue:"Mombasa Arena", day:"Matchday 1" },
          { home:"Team F",  away:"Team G",  hs:2,as:1,status:"Completed",venue:"Mombasa Arena", day:"Matchday 1" },
          { home:"Team D",  away:"Team F",  hs:2,as:1,status:"Completed",venue:"Mombasa Arena", day:"Matchday 2" },
          { home:"Team E",  away:"Team G",  hs:3,as:0,status:"Completed",venue:"Mombasa Arena", day:"Matchday 2" },
          { home:"Team D",  away:"Team G",  hs:0,as:0,status:"Scheduled",venue:"Mombasa Arena", day:"Matchday 3" },
          { home:"Team E",  away:"Team F",  hs:0,as:0,status:"Scheduled",venue:"Mombasa Arena", day:"Matchday 3" },
        ],
      },
      C: {
        standings: [
          { name:"Team H",  p:2,w:2,d:0,l:0,gf:6,ga:1,pts:6 },
          { name:"Team I",  p:2,w:1,d:0,l:1,gf:4,ga:3,pts:3 },
          { name:"Team J",  p:2,w:0,d:0,l:2,gf:1,ga:7,pts:0 },
        ],
        fixtures: [
          { home:"Team H",  away:"Team I",  hs:3,as:1,status:"Completed",venue:"Kisumu Stad.", day:"Matchday 1" },
          { home:"Team H",  away:"Team J",  hs:3,as:0,status:"Completed",venue:"Kisumu Stad.", day:"Matchday 2" },
          { home:"Team I",  away:"Team J",  hs:0,as:0,status:"Scheduled",venue:"Kisumu Stad.", day:"Matchday 3" },
        ],
      },
    };

    const knockoutRounds = [
      {
        round: "Quarter Finals",
        date: "Oct 5–6",
        matches: [
          { id:"QF1", home:"Nairobi FC", away:"Team E",   hs:24,as:18, status:"Completed", venue:"Nairobi Stad."  },
          { id:"QF2", home:"Team D",     away:"Team Alpha",hs:31,as:20, status:"Completed", venue:"Kasarani"       },
          { id:"QF3", home:"Team H",     away:"Team F",   hs:0, as:0,  status:"Scheduled", venue:"Nairobi Stad."  },
          { id:"QF4", home:"Team I",     away:"Team Beta", hs:0, as:0,  status:"Scheduled", venue:"Kasarani"       },
        ],
      },
      {
        round: "Semi Finals",
        date: "Oct 12",
        matches: [
          { id:"SF1", home:"Winner QF1", away:"Winner QF2", hs:0,as:0, status:"TBD", venue:"TBD" },
          { id:"SF2", home:"Winner QF3", away:"Winner QF4", hs:0,as:0, status:"TBD", venue:"TBD" },
        ],
      },
      {
        round: "Final",
        date: "Nov 30",
        matches: [
          { id:"F",   home:"Winner SF1", away:"Winner SF2", hs:0,as:0, status:"TBD", venue:"Main Stadium" },
        ],
      },
    ];

    const subLinks = ["Overview","Groups","Teams","Fixtures","Schedule","Disciplinary"];

    // ── Shared helpers ─────────────────────────────────────────────────────
    const FixtureCard = ({ f }) => {
      const isLive = f.status === "Live";
      const isDone = f.status === "Completed";
      return (
        <div style={{ background:COLORS.surface,borderRadius:8,padding:"10px 14px",marginBottom:6,borderLeft:isLive?`3px solid ${COLORS.accentRed}`:isDone?`3px solid ${COLORS.border}`:`3px solid ${COLORS.border}`,opacity:f.status==="TBD"?0.5:1 }}>
          <div style={{ display:"flex",justifyContent:"space-between",marginBottom:6 }}>
            <span style={{ fontSize:11,color:isLive?COLORS.accentRed:COLORS.textMuted }}>{f.venue}{f.day?` · ${f.day}`:""}</span>
            <span style={{ padding:"2px 8px",borderRadius:4,fontSize:10,fontWeight:700,fontFamily:"'JetBrains Mono'",background:isLive?"rgba(255,69,96,0.12)":isDone?"rgba(107,122,153,0.12)":f.status==="TBD"?"rgba(107,122,153,0.08)":"rgba(0,212,255,0.12)",color:isLive?COLORS.accentRed:isDone?COLORS.textMuted:f.status==="TBD"?COLORS.textDim:COLORS.accent }}>
              {f.status}
            </span>
          </div>
          <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between" }}>
            <span style={{ fontSize:13,fontWeight:600,color:COLORS.text,flex:1 }}>{f.home}</span>
            <div style={{ padding:"4px 14px",background:COLORS.surfaceAlt,borderRadius:6,textAlign:"center",margin:"0 12px",flexShrink:0 }}>
              {isDone || isLive
                ? <span style={{ fontFamily:"'Bebas Neue'",fontSize:20,color:isLive?COLORS.accentRed:COLORS.text,letterSpacing:2 }}>{f.hs} — {f.as}</span>
                : <span style={{ fontFamily:"'Bebas Neue'",fontSize:16,color:COLORS.textMuted,letterSpacing:2 }}>VS</span>
              }
            </div>
            <span style={{ fontSize:13,fontWeight:600,color:COLORS.text,flex:1,textAlign:"right" }}>{f.away}</span>
          </div>
        </div>
      );
    };

    const StandingsTable = ({ standings }) => (
      <div style={{ background:COLORS.surface,border:`1px solid ${COLORS.border}`,borderRadius:10,overflow:"hidden",marginBottom:16 }}>
        <div style={{ display:"grid",gridTemplateColumns:"24px 1fr 36px 36px 36px 36px 36px 36px 44px",padding:"7px 14px",background:COLORS.surfaceAlt,borderBottom:`1px solid ${COLORS.border}` }}>
          {["#","Team","P","W","D","L","GF","GA","Pts"].map(h => (
            <span key={h} style={{ fontSize:10,color:COLORS.textMuted,fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",fontFamily:"'JetBrains Mono'",textAlign:h!=="Team"?"center":"left" }}>{h}</span>
          ))}
        </div>
        {standings.map((t,i) => (
          <div key={i} style={{ display:"grid",gridTemplateColumns:"24px 1fr 36px 36px 36px 36px 36px 36px 44px",padding:"9px 14px",borderBottom:i<standings.length-1?`1px solid ${COLORS.border}`:"none",background:i%2===0?"transparent":COLORS.surfaceAlt }}>
            <span style={{ fontSize:12,color:i<2?COLORS.accentGold:COLORS.textDim,fontFamily:"'JetBrains Mono'",textAlign:"center" }}>{i+1}</span>
            <span style={{ fontSize:13,fontWeight:i<2?700:500,color:i<2?COLORS.text:COLORS.textMuted }}>{t.name}{i<2?" ↑":""}</span>
            {[t.p,t.w,t.d,t.l,t.gf,t.ga].map((v,j) => (
              <span key={j} style={{ fontSize:12,color:COLORS.textMuted,textAlign:"center" }}>{v}</span>
            ))}
            <span style={{ fontFamily:"'Bebas Neue'",fontSize:20,color:i<2?COLORS.accent:COLORS.text,textAlign:"center",letterSpacing:1 }}>{t.pts}</span>
          </div>
        ))}
        <div style={{ padding:"6px 14px",fontSize:11,color:COLORS.textMuted,display:"flex",alignItems:"center",gap:6 }}>
          <span style={{ color:COLORS.accentGold }}>↑</span> Top 2 qualify for knockout stage
        </div>
      </div>
    );

    return (
      <div style={{ display:"flex",flex:1,overflow:"hidden",margin:"-24px -28px",minHeight:"100%" }}>

        {/* Tournament sub-menu */}
        <div style={{ width:200,background:COLORS.surface,borderRight:`1px solid ${COLORS.border}`,padding:"16px 10px",flexShrink:0,display:"flex",flexDirection:"column",gap:2 }}>
          <div style={{ fontSize:10,color:COLORS.textMuted,fontFamily:"'JetBrains Mono'",textTransform:"uppercase",letterSpacing:"0.06em",padding:"4px 10px",marginBottom:6 }}>
            {tourn.name.length>22?tourn.name.slice(0,22)+"…":tourn.name}
          </div>
          {subLinks.map(s => (
            <div key={s}
              className={`sidebar-link ${tournamentSubPage===s.toLowerCase()?"active":""}`}
              onClick={() => { setTournamentSubPage(s.toLowerCase()); setSelectedTeam(null); }}>
              <span style={{ fontSize:13 }}>{s}</span>
            </div>
          ))}
          <div style={{ marginTop:16,paddingTop:12,borderTop:`1px solid ${COLORS.border}` }}>
            <div style={{ fontSize:10,color:COLORS.textMuted,fontFamily:"'JetBrains Mono'",textTransform:"uppercase",letterSpacing:"0.06em",padding:"4px 10px",marginBottom:6 }}>All tournaments</div>
            {mockTournaments.map(t => (
              <div key={t.id}
                onClick={() => { setActiveTournament(t); setTournamentSubPage("overview"); setSelectedTeam(null); }}
                style={{ padding:"6px 10px",borderRadius:6,fontSize:12,cursor:"pointer",color:t.id===tourn.id?COLORS.accent:COLORS.textMuted,background:t.id===tourn.id?"rgba(0,212,255,0.08)":"transparent",marginBottom:2,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis" }}
                onMouseEnter={e => { if(t.id!==tourn.id) e.currentTarget.style.background=COLORS.surfaceAlt; }}
                onMouseLeave={e => { if(t.id!==tourn.id) e.currentTarget.style.background="transparent"; }}>
                {t.name.length>20?t.name.slice(0,20)+"…":t.name}
              </div>
            ))}
          </div>
        </div>

        {/* Main content area */}
        <div style={{ flex:1,overflowY:"auto",background:COLORS.bg,display:"flex",flexDirection:"column" }}>

          {/* Tournament header — always visible */}
          <div style={{ padding:"20px 28px 0",flexShrink:0 }}>
            <div style={{ display:"flex",alignItems:"center",gap:12,marginBottom:6 }}>
              <button onClick={onBack} className="btn-ghost" style={{ padding:"6px 14px",fontSize:12 }}>← Back</button>
              <div>
                <h2 style={{ fontFamily:"'Bebas Neue'",fontSize:28,letterSpacing:3,color:COLORS.text }}>{tourn.name}</h2>
                <div style={{ display:"flex",alignItems:"center",gap:10,marginTop:3 }}>
                  <StatusBadge status={tourn.status}/>
                  <span style={{ padding:"3px 10px",borderRadius:4,fontSize:11,fontWeight:700,background:"rgba(167,139,250,0.12)",color:"#A78BFA",fontFamily:"'JetBrains Mono'" }}>{tourn.format}</span>
                  <span style={{ fontSize:12,color:COLORS.textMuted }}>{tourn.sport} · {tourn.location}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sub-page content */}
          <div style={{ flex:1,padding:"16px 28px 28px" }}>

            {/* ── OVERVIEW ── */}
            {tournamentSubPage === "overview" && (
              <div className="animate-in">
                {pendingTeams.length > 0 && (
                  <div style={{ padding:"12px 16px",background:"rgba(255,184,0,0.08)",border:`1px solid rgba(255,184,0,0.25)`,borderRadius:10,marginBottom:16,display:"flex",justifyContent:"space-between",alignItems:"center" }}>
                    <div style={{ display:"flex",alignItems:"center",gap:8 }}>
                      <span style={{ width:7,height:7,borderRadius:"50%",background:COLORS.accentGold,display:"inline-block" }}/>
                      <span style={{ fontSize:13,color:COLORS.accentGold,fontWeight:600 }}>{pendingTeams.length} team{pendingTeams.length>1?"s":""} pending approval</span>
                    </div>
                    <button onClick={() => setTournamentSubPage("teams")} style={{ padding:"4px 12px",borderRadius:5,border:`1px solid ${COLORS.accentGold}`,background:"transparent",color:COLORS.accentGold,fontSize:11,cursor:"pointer" }}>Review</button>
                  </div>
                )}
                <div style={{ display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:12,marginBottom:20 }}>
                  {[
                    { label:"Teams",      value:tourn.teams,       color:COLORS.accent      },
                    { label:"Players",    value:tourn.players,     color:COLORS.accentGreen  },
                    { label:"Fixtures",   value:tourn.matches,     color:COLORS.accentGold   },
                    { label:"Live now",   value:tourn.live,        color:COLORS.accentRed    },
                    { label:"Disciplinary",value:tourn.disciplinary,color:tourn.disciplinary>0?COLORS.accentRed:COLORS.textMuted },
                  ].map((s,i) => (
                    <div key={i} className="card" style={{ padding:"14px 16px",textAlign:"center" }}>
                      <div style={{ fontFamily:"'Bebas Neue'",fontSize:30,color:s.color,letterSpacing:2 }}>{s.value}</div>
                      <div style={{ fontSize:11,color:COLORS.textMuted,marginTop:4 }}>{s.label}</div>
                    </div>
                  ))}
                </div>
                {liveMatch && (
                  <div style={{ padding:"12px 18px",background:"rgba(255,69,96,0.08)",border:`1px solid rgba(255,69,96,0.25)`,borderRadius:10,marginBottom:16,display:"flex",justifyContent:"space-between",alignItems:"center" }}>
                    <div style={{ display:"flex",alignItems:"center",gap:10 }}>
                      <span style={{ width:8,height:8,borderRadius:"50%",background:COLORS.accentRed,display:"inline-block",animation:"pulse-dot 1.5s infinite" }}/>
                      <span style={{ fontSize:13,color:COLORS.accentRed,fontWeight:600 }}>Live: {liveMatch.home} vs {liveMatch.away} · {liveMatch.round} · {liveMatch.venue}</span>
                    </div>
                    <span style={{ fontFamily:"'Bebas Neue'",fontSize:22,color:COLORS.accentRed,letterSpacing:2 }}>{liveMatch.hs} — {liveMatch.as}</span>
                  </div>
                )}
                <div className="card" style={{ padding:20 }}>
                  <h3 style={{ fontSize:13,fontWeight:700,marginBottom:14,color:COLORS.text }}>Recent activity</h3>
                  {[
                    { text:`Team Alpha registered — 16 players`, time:"5h ago"  },
                    { text:`Match score updated: 1–2 (Live)`,    time:"10m ago" },
                    { text:`Disciplinary case opened`,           time:"1d ago"  },
                    { text:`${tourn.name} status set to ${tourn.status}`, time:"2d ago" },
                  ].map((a,i) => (
                    <div key={i} style={{ display:"flex",justifyContent:"space-between",padding:"9px 0",borderBottom:i<3?`1px solid ${COLORS.border}`:"none" }}>
                      <span style={{ fontSize:12,color:COLORS.text }}>{a.text}</span>
                      <span style={{ fontSize:11,color:COLORS.textDim,fontFamily:"'JetBrains Mono'",flexShrink:0,marginLeft:12 }}>{a.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── GROUPS ── */}
            {tournamentSubPage === "groups" && (
              <div className="animate-in">
                {/* Group tabs */}
                <div style={{ display:"flex",gap:8,marginBottom:20,borderBottom:`1px solid ${COLORS.border}`,paddingBottom:0 }}>
                  {["A","B","C","Knockout"].map(g => (
                    <button key={g}
                      onClick={() => setActiveGroupTab(g)}
                      style={{ padding:"8px 20px",borderRadius:"6px 6px 0 0",fontSize:13,fontWeight:600,cursor:"pointer",border:`1px solid ${COLORS.border}`,borderBottom:activeGroupTab===g?`2px solid ${COLORS.accent}`:`1px solid ${COLORS.border}`,background:activeGroupTab===g?"rgba(0,212,255,0.08)":COLORS.surface,color:activeGroupTab===g?COLORS.accent:COLORS.textMuted,fontFamily:"'DM Sans'",transition:"all 0.15s",marginBottom:-1 }}>
                      {g === "Knockout" ? "🏆 Knockout" : `Group ${g}`}
                    </button>
                  ))}
                </div>

                {/* Group A / B / C */}
                {["A","B","C"].includes(activeGroupTab) && groups[activeGroupTab] && (
                  <div>
                    <div style={{ fontSize:14,fontWeight:700,color:COLORS.text,marginBottom:14 }}>Group {activeGroupTab} — Standings</div>
                    <StandingsTable standings={groups[activeGroupTab].standings}/>
                    <div style={{ fontSize:14,fontWeight:700,color:COLORS.text,marginBottom:12 }}>Group {activeGroupTab} — Fixtures</div>
                    {(() => {
                      const days = [...new Set(groups[activeGroupTab].fixtures.map(f=>f.day))];
                      return days.map(day => (
                        <div key={day} style={{ marginBottom:14 }}>
                          <div style={{ fontSize:11,fontWeight:700,color:COLORS.textMuted,fontFamily:"'JetBrains Mono'",textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:8,paddingBottom:6,borderBottom:`1px solid ${COLORS.border}` }}>{day}</div>
                          {groups[activeGroupTab].fixtures.filter(f=>f.day===day).map((f,i) => (
                            <FixtureCard key={i} f={f}/>
                          ))}
                        </div>
                      ));
                    })()}
                  </div>
                )}

                {/* Knockout bracket */}
                {activeGroupTab === "Knockout" && (
                  <div>
                    <div style={{ fontSize:14,fontWeight:700,color:COLORS.text,marginBottom:4 }}>Knockout Stage</div>
                    <div style={{ fontSize:12,color:COLORS.textMuted,marginBottom:20 }}>Top 2 from each group advance · QF → SF → Final</div>
                    {knockoutRounds.map((round,ri) => (
                      <div key={ri} style={{ marginBottom:24 }}>
                        <div style={{ display:"flex",alignItems:"center",gap:12,marginBottom:12 }}>
                          <div style={{ fontSize:13,fontWeight:700,color:COLORS.text }}>{round.round}</div>
                          <div style={{ fontSize:11,color:COLORS.textMuted,fontFamily:"'JetBrains Mono'" }}>· {round.date}</div>
                          <div style={{ flex:1,height:1,background:COLORS.border }}/>
                        </div>
                        <div style={{ display:"grid",gridTemplateColumns:round.matches.length===1?"1fr 1fr":"repeat(2,1fr)",gap:12,maxWidth:round.matches.length===1?"50%":"100%" }}>
                          {round.matches.map((m,mi) => (
                            <div key={mi} style={{ background:COLORS.surface,border:`1px solid ${m.status==="Completed"?COLORS.accentGold:COLORS.border}`,borderRadius:10,padding:"12px 16px",opacity:m.status==="TBD"?0.45:1 }}>
                              <div style={{ fontSize:10,color:COLORS.textMuted,fontFamily:"'JetBrains Mono'",marginBottom:8 }}>{m.id} · {m.venue}</div>
                              {/* Home team */}
                              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",padding:"7px 0",borderBottom:`1px solid ${COLORS.border}` }}>
                                <span style={{ fontSize:13,fontWeight:m.status==="Completed"&&m.hs>m.as?700:500,color:m.status==="Completed"&&m.hs>m.as?COLORS.accent:COLORS.text }}>{m.home}</span>
                                <span style={{ fontFamily:"'Bebas Neue'",fontSize:20,color:m.status==="Completed"&&m.hs>m.as?COLORS.accent:COLORS.textMuted,letterSpacing:1 }}>
                                  {m.status==="Completed"||m.status==="Live"?m.hs:"—"}
                                </span>
                              </div>
                              {/* Away team */}
                              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",padding:"7px 0" }}>
                                <span style={{ fontSize:13,fontWeight:m.status==="Completed"&&m.as>m.hs?700:500,color:m.status==="Completed"&&m.as>m.hs?COLORS.accent:COLORS.text }}>{m.away}</span>
                                <span style={{ fontFamily:"'Bebas Neue'",fontSize:20,color:m.status==="Completed"&&m.as>m.hs?COLORS.accent:COLORS.textMuted,letterSpacing:1 }}>
                                  {m.status==="Completed"||m.status==="Live"?m.as:"—"}
                                </span>
                              </div>
                              <div style={{ marginTop:8,display:"flex",justifyContent:"space-between",alignItems:"center" }}>
                                <span style={{ padding:"2px 8px",borderRadius:4,fontSize:10,fontWeight:700,fontFamily:"'JetBrains Mono'",background:m.status==="Completed"?"rgba(0,230,118,0.12)":m.status==="Scheduled"?"rgba(0,212,255,0.12)":m.status==="Live"?"rgba(255,69,96,0.12)":"rgba(107,122,153,0.08)",color:m.status==="Completed"?COLORS.accentGreen:m.status==="Scheduled"?COLORS.accent:m.status==="Live"?COLORS.accentRed:COLORS.textDim }}>
                                  {m.status}
                                </span>
                                {m.status==="Scheduled" && (
                                  <button style={{ padding:"3px 10px",borderRadius:5,border:`1px solid ${COLORS.accent}`,background:"transparent",color:COLORS.accent,fontSize:10,cursor:"pointer",fontFamily:"'DM Sans'" }}>
                                    Update Score
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ── TEAMS ── */}
            {tournamentSubPage === "teams" && (
              <div className="animate-in" style={{ display:"flex",gap:0,margin:"-16px -28px -28px",flex:1,minHeight:"100%" }}>
                {/* Teams list */}
                <div style={{ flex:1,padding:"16px 20px",overflowY:"auto" }}>
                  <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14 }}>
                    <div>
                      <h3 style={{ fontFamily:"'Bebas Neue'",fontSize:22,letterSpacing:2,color:COLORS.text }}>TEAMS</h3>
                      <p style={{ fontSize:12,color:COLORS.textMuted }}>{teams.length} teams — click to view details</p>
                    </div>
                    <button className="btn-primary" onClick={() => openPanel("team","add")} style={{ display:"flex",alignItems:"center",gap:6,padding:"8px 16px",fontSize:12 }}>
                      <Icon name="plus" size={13} color={COLORS.bg}/> Register Team
                    </button>
                  </div>
                  <div className="card" style={{ overflow:"hidden" }}>
                    <THead cols="1fr 60px 80px 100px 70px" headers={["Team","Players","Group","Clearance","Action"]}/>
                    {teams.map((t,i) => (
                      <div key={t.id}
                        onClick={() => setSelectedTeam(t)}
                        style={{ display:"grid",gridTemplateColumns:"1fr 60px 80px 100px 70px",alignItems:"center",padding:"0 16px",height:56,borderBottom:`1px solid ${COLORS.border}`,cursor:"pointer",background:selectedTeam?.id===t.id?"rgba(0,212,255,0.06)":t.clearance==="Pending"?"rgba(255,184,0,0.03)":i%2===0?"transparent":COLORS.surfaceAlt,borderLeft:selectedTeam?.id===t.id?`3px solid ${COLORS.accent}`:t.clearance==="Pending"?`3px solid ${COLORS.accentGold}`:"3px solid transparent",transition:"all 0.15s" }}>
                        <div>
                          <div style={{ fontSize:13,fontWeight:600,color:COLORS.text }}>{t.name}</div>
                          <div style={{ fontSize:11,color:COLORS.textMuted }}>{t.coach} · {t.registered_at}</div>
                        </div>
                        <span style={{ fontFamily:"'Bebas Neue'",fontSize:20,color:COLORS.accent,letterSpacing:1 }}>{t.players}</span>
                        <span style={{ padding:"3px 8px",borderRadius:4,fontSize:10,fontWeight:700,background:"rgba(0,212,255,0.1)",color:COLORS.accent,fontFamily:"'JetBrains Mono'" }}>Group A</span>
                        <StatusBadge status={t.clearance}/>
                        <span style={{ fontSize:11,color:COLORS.accent }}>View →</span>
                      </div>
                    ))}
                    {teams.length === 0 && (
                      <div style={{ textAlign:"center",padding:"40px",color:COLORS.textMuted,fontSize:13 }}>No teams registered yet.</div>
                    )}
                  </div>
                </div>

                {/* Team detail slide panel */}
                {selectedTeam && (
                  <div style={{ width:400,background:COLORS.surface,borderLeft:`1px solid ${COLORS.border}`,display:"flex",flexDirection:"column",animation:"slide-in-right 0.3s ease forwards",overflowY:"auto",flexShrink:0 }}>
                    <div style={{ padding:"16px 20px",borderBottom:`1px solid ${COLORS.border}`,display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexShrink:0 }}>
                      <div>
                        <h3 style={{ fontFamily:"'Bebas Neue'",fontSize:20,letterSpacing:2,color:COLORS.text }}>{selectedTeam.name}</h3>
                        <div style={{ fontSize:11,color:COLORS.textMuted,marginTop:3 }}>{tourn.name} · Group A</div>
                      </div>
                      <div style={{ display:"flex",alignItems:"center",gap:8 }}>
                        <StatusBadge status={selectedTeam.clearance}/>
                        <button onClick={() => setSelectedTeam(null)} style={{ background:"none",border:"none",cursor:"pointer",color:COLORS.textMuted,padding:4 }}>
                          <Icon name="close" size={18} color={COLORS.textMuted}/>
                        </button>
                      </div>
                    </div>
                    <div style={{ padding:"16px 20px",flex:1,overflowY:"auto" }}>
                      {/* Team info */}
                      <div style={{ fontSize:11,color:COLORS.textMuted,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",fontFamily:"'JetBrains Mono'",marginBottom:8 }}>Team info</div>
                      {[
                        { label:"Sport",        value:selectedTeam.sport||tourn.sport       },
                        { label:"Home Ground",   value:"Nairobi Stadium"                    },
                        { label:"Registered by", value:selectedTeam.registered_by            },
                        { label:"Registered",    value:selectedTeam.registered_at            },
                        { label:"Clearance",     value:<StatusBadge status={selectedTeam.clearance}/> },
                      ].map((r,i) => (
                        <div key={i} style={{ display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:`1px solid ${COLORS.border}` }}>
                          <span style={{ fontSize:12,color:COLORS.textMuted,fontFamily:"'JetBrains Mono'" }}>{r.label}</span>
                          <span style={{ fontSize:13,color:COLORS.text,fontWeight:600 }}>{r.value}</span>
                        </div>
                      ))}

                      {/* Officials */}
                      <div style={{ fontSize:11,color:COLORS.textMuted,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",fontFamily:"'JetBrains Mono'",margin:"16px 0 8px" }}>Team officials</div>
                      {[
                        { label:"Head Coach",    value:selectedTeam.coach   },
                        { label:"Team Manager",  value:selectedTeam.manager },
                        { label:"Doctor/Physio", value:selectedTeam.doctor  },
                      ].map((r,i) => (
                        <div key={i} style={{ display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:`1px solid ${COLORS.border}` }}>
                          <span style={{ fontSize:12,color:COLORS.textMuted,fontFamily:"'JetBrains Mono'" }}>{r.label}</span>
                          <span style={{ fontSize:13,color:COLORS.text,fontWeight:600 }}>{r.value||"—"}</span>
                        </div>
                      ))}

                      {/* Players */}
                      <div style={{ fontSize:11,color:COLORS.textMuted,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",fontFamily:"'JetBrains Mono'",margin:"16px 0 8px" }}>
                        Players ({selectedTeam.players})
                      </div>
                      {(mockPlayersByTeam[selectedTeam.id]||[]).map((p,i) => (
                        <div key={p.id} style={{ display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:`1px solid ${COLORS.border}` }}>
                          <div style={{ width:34,height:34,borderRadius:8,background:"rgba(0,212,255,0.12)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,color:COLORS.accent,fontFamily:"'JetBrains Mono'",flexShrink:0 }}>
                            {p.jersey}
                          </div>
                          <div style={{ flex:1 }}>
                            <div style={{ fontSize:13,fontWeight:600,color:COLORS.text }}>{p.name}</div>
                            <div style={{ fontSize:11,color:COLORS.textMuted }}>{p.position}</div>
                          </div>
                          <div style={{ textAlign:"right" }}>
                            <div style={{ fontSize:11,color:COLORS.textMuted }}>DOB: {p.dob}</div>
                            <div style={{ fontSize:11,color:COLORS.textDim,fontFamily:"'JetBrains Mono'" }}>ID: {p.id_number}</div>
                          </div>
                        </div>
                      ))}
                      {selectedTeam.players > (mockPlayersByTeam[selectedTeam.id]||[]).length && (
                        <div style={{ textAlign:"center",padding:"10px 0",fontSize:12,color:COLORS.textMuted }}>
                          + {selectedTeam.players - (mockPlayersByTeam[selectedTeam.id]||[]).length} more players
                        </div>
                      )}

                      {/* Actions */}
                      <div style={{ display:"flex",gap:8,marginTop:16 }}>
                        {selectedTeam.clearance !== "Approved" && (
                          <button className="btn-primary" style={{ flex:1,background:"rgba(0,230,118,0.15)",border:`1px solid ${COLORS.accentGreen}`,color:COLORS.accentGreen }}>
                            ✓ Approve Team
                          </button>
                        )}
                        <button className="btn-ghost" style={{ flex:1,color:COLORS.accentRed,borderColor:COLORS.accentRed }}>
                          ✕ Reject
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Add team panel */}
                {slidePanel==="add" && panelType==="team" && (
                  <SlidePanel title="REGISTER TEAM" onClose={closePanel}>
                    <Field label="Team Name" placeholder="e.g. Nairobi FC"/>
                    <Field label="Head Coach" placeholder="Coach name"/>
                    <Field label="Coach Phone" placeholder="+254..." type="tel"/>
                    <Field label="Team Manager" placeholder="Manager name"/>
                    <Field label="Doctor / Physio" placeholder="Doctor name"/>
                    <div style={{ display:"flex",gap:10,marginTop:20 }}>
                      <button className="btn-primary" style={{ flex:1 }}>Register Team</button>
                      <button className="btn-ghost" onClick={closePanel} style={{ flex:1 }}>Cancel</button>
                    </div>
                  </SlidePanel>
                )}
              </div>
            )}

            {/* ── FIXTURES ── */}
            {tournamentSubPage === "fixtures" && (
              <div className="animate-in">
                <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16 }}>
                  <div>
                    <h3 style={{ fontFamily:"'Bebas Neue'",fontSize:22,letterSpacing:2,color:COLORS.text }}>FIXTURES</h3>
                    <p style={{ fontSize:12,color:COLORS.textMuted }}>{matches.length} matches</p>
                  </div>
                  <button className="btn-primary" onClick={() => openPanel("match","add")} style={{ display:"flex",alignItems:"center",gap:6,padding:"8px 16px",fontSize:12 }}>
                    <Icon name="plus" size={13} color={COLORS.bg}/> Schedule Match
                  </button>
                </div>

                {/* Live alert */}
                {liveMatch && (
                  <div style={{ padding:"12px 18px",background:"rgba(255,69,96,0.08)",border:`1px solid rgba(255,69,96,0.25)`,borderRadius:10,marginBottom:14,display:"flex",justifyContent:"space-between",alignItems:"center" }}>
                    <div>
                      <div style={{ fontSize:11,color:COLORS.accentRed,fontWeight:700,marginBottom:3 }}>LIVE · {liveMatch.round} · {liveMatch.venue}</div>
                      <div style={{ fontSize:14,fontWeight:700,color:COLORS.text }}>{liveMatch.home} vs {liveMatch.away}</div>
                    </div>
                    <div style={{ display:"flex",alignItems:"center",gap:10 }}>
                      <span style={{ fontFamily:"'Bebas Neue'",fontSize:28,color:COLORS.accentRed,letterSpacing:3 }}>{liveMatch.hs} — {liveMatch.as}</span>
                      <ActionBtn label="Update Score" color={COLORS.accentRed} onClick={() => {}}/>
                    </div>
                  </div>
                )}

                {/* Group stage fixtures */}
                <div style={{ fontSize:12,fontWeight:700,color:COLORS.text,marginBottom:12,paddingBottom:8,borderBottom:`1px solid ${COLORS.border}`,display:"flex",alignItems:"center",gap:10 }}>
                  Group Stage Fixtures
                  <span style={{ fontSize:11,color:COLORS.textMuted,fontWeight:400 }}>· All groups</span>
                </div>
                {["A","B","C"].map(g => (
                  groups[g] && (
                    <div key={g} style={{ marginBottom:16 }}>
                      <div style={{ fontSize:11,fontWeight:700,color:COLORS.textMuted,fontFamily:"'JetBrains Mono'",textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:8 }}>Group {g}</div>
                      {groups[g].fixtures.map((f,i) => <FixtureCard key={i} f={f}/>)}
                    </div>
                  )
                ))}

                {/* Knockout stage */}
                <div style={{ fontSize:12,fontWeight:700,color:COLORS.text,marginBottom:12,paddingBottom:8,borderBottom:`1px solid ${COLORS.border}`,paddingTop:8,borderTop:`1px solid ${COLORS.border}`,marginTop:8,display:"flex",alignItems:"center",gap:10 }}>
                  Knockout Stage
                  <span style={{ fontSize:11,color:COLORS.textMuted,fontWeight:400 }}>· QF → SF → Final</span>
                </div>
                {knockoutRounds.map((round,ri) => (
                  <div key={ri} style={{ marginBottom:16 }}>
                    <div style={{ fontSize:11,fontWeight:700,color:COLORS.textMuted,fontFamily:"'JetBrains Mono'",textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:8 }}>{round.round} · {round.date}</div>
                    {round.matches.map((m,mi) => <FixtureCard key={mi} f={{ ...m,day:"",venue:m.venue }}/>)}
                  </div>
                ))}

                {slidePanel==="add" && panelType==="match" && (
                  <SlidePanel title="SCHEDULE MATCH" onClose={closePanel}>
                    <Field label="Match Type" options={["Group Stage","Quarter Final","Semi Final","Final"]}/>
                    <Field label="Home Team" options={teams.map(t=>t.name)}/>
                    <Field label="Away Team" options={teams.map(t=>t.name)}/>
                    <Field label="Venue" placeholder="e.g. Nairobi Stadium"/>
                    <Field label="Date & Time" type="datetime-local"/>
                    <div style={{ display:"flex",gap:10,marginTop:20 }}>
                      <button className="btn-primary" style={{ flex:1 }}>Schedule Match</button>
                      <button className="btn-ghost" onClick={closePanel} style={{ flex:1 }}>Cancel</button>
                    </div>
                  </SlidePanel>
                )}
              </div>
            )}

            {/* ── PLAYERS ── */}
            {tournamentSubPage === "players" && (
              <div className="animate-in">
                <div style={{ marginBottom:16 }}>
                  <h3 style={{ fontFamily:"'Bebas Neue'",fontSize:22,letterSpacing:2,color:COLORS.text }}>PLAYERS</h3>
                  <p style={{ fontSize:12,color:COLORS.textMuted }}>All players across all teams</p>
                </div>
                <div className="card" style={{ overflow:"hidden" }}>
                  <THead cols="36px 1fr 80px 60px 80px 110px 110px" headers={["#","Name","Team","Jersey","Position","DOB","ID Number"]}/>
                  {teams.flatMap(t => (mockPlayersByTeam[t.id]||[]).map(p=>({...p,team:t.name}))).map((p,i) => (
                    <div key={i} style={{ display:"grid",gridTemplateColumns:"36px 1fr 80px 60px 80px 110px 110px",alignItems:"center",padding:"0 16px",height:48,borderBottom:`1px solid ${COLORS.border}`,background:i%2===0?"transparent":COLORS.surfaceAlt }}>
                      <span style={{ fontSize:11,color:COLORS.textDim,fontFamily:"'JetBrains Mono'" }}>{i+1}</span>
                      <span style={{ fontSize:13,fontWeight:600,color:COLORS.text }}>{p.name}</span>
                      <span style={{ fontSize:11,color:COLORS.textMuted }}>{p.team}</span>
                      <div style={{ width:28,height:28,borderRadius:"50%",background:"rgba(0,212,255,0.12)",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'JetBrains Mono'",fontSize:12,fontWeight:700,color:COLORS.accent }}>{p.jersey}</div>
                      <span style={{ fontSize:12,color:COLORS.textMuted }}>{p.position}</span>
                      <span style={{ fontSize:11,color:COLORS.textMuted,fontFamily:"'JetBrains Mono'" }}>{p.dob}</span>
                      <span style={{ fontSize:11,color:COLORS.textDim,fontFamily:"'JetBrains Mono'" }}>{p.id_number}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── SCHEDULE ── */}
            {tournamentSubPage === "schedule" && (
              <div className="animate-in">
                <h3 style={{ fontFamily:"'Bebas Neue'",fontSize:22,letterSpacing:2,color:COLORS.text,marginBottom:4 }}>SCHEDULE</h3>
                <p style={{ fontSize:12,color:COLORS.textMuted,marginBottom:20 }}>Full match calendar</p>
                {["Matchday 1","Matchday 2","Matchday 3"].map((day,di) => (
                  <div key={day} style={{ marginBottom:16 }}>
                    <div style={{ fontSize:11,fontWeight:700,color:COLORS.textMuted,fontFamily:"'JetBrains Mono'",textTransform:"uppercase",letterSpacing:"0.06em",padding:"6px 0",borderBottom:`1px solid ${COLORS.border}`,marginBottom:8 }}>{day}</div>
                    {matches.filter((_,i) => i%3===di%3).slice(0,2).map((m,i) => (
                      <div key={i} className="card" style={{ padding:"12px 16px",marginBottom:8 }}>
                        <div style={{ display:"flex",justifyContent:"space-between",marginBottom:6 }}>
                          <span style={{ fontSize:11,color:COLORS.textMuted }}>{m.round} · {m.venue}</span>
                          <StatusBadge status={m.status}/>
                        </div>
                        <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between" }}>
                          <span style={{ fontSize:14,fontWeight:700,color:COLORS.text }}>{m.home}</span>
                          <div style={{ padding:"6px 16px",background:COLORS.surfaceAlt,borderRadius:8,textAlign:"center" }}>
                            {m.status!=="Scheduled"
                              ? <span style={{ fontFamily:"'Bebas Neue'",fontSize:22,color:m.status==="Live"?COLORS.accentRed:COLORS.text,letterSpacing:2 }}>{m.hs} — {m.as}</span>
                              : <span style={{ fontFamily:"'Bebas Neue'",fontSize:18,color:COLORS.textMuted,letterSpacing:2 }}>VS</span>
                            }
                            <div style={{ fontSize:10,color:COLORS.textMuted,marginTop:2 }}>{m.date}</div>
                          </div>
                          <span style={{ fontSize:14,fontWeight:700,color:COLORS.text }}>{m.away}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}

            {/* ── DISCIPLINARY ── */}
            {tournamentSubPage === "disciplinary" && (
              <div className="animate-in">
                <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16 }}>
                  <div>
                    <h3 style={{ fontFamily:"'Bebas Neue'",fontSize:22,letterSpacing:2,color:COLORS.text }}>DISCIPLINARY</h3>
                    <p style={{ fontSize:12,color:COLORS.textMuted }}>{mockDisciplinary.length} cases</p>
                  </div>
                  <button className="btn-primary" onClick={() => openPanel("disciplinary","add")} style={{ display:"flex",alignItems:"center",gap:6,padding:"8px 16px",fontSize:12 }}>
                    <Icon name="plus" size={13} color={COLORS.bg}/> Report Incident
                  </button>
                </div>
                <div className="card" style={{ overflow:"hidden" }}>
                  <THead cols="1fr 1fr 90px 100px 80px 120px" headers={["Player","Team","Sanction","Status","Games","Reported By"]}/>
                  {mockDisciplinary.map((d,i) => (
                    <div key={d.id} style={{ display:"grid",gridTemplateColumns:"1fr 1fr 90px 100px 80px 120px",alignItems:"center",padding:"0 16px",height:52,borderBottom:`1px solid ${COLORS.border}`,background:i%2===0?"transparent":COLORS.surfaceAlt }}>
                      <span style={{ fontSize:13,fontWeight:600,color:COLORS.text }}>{d.player}</span>
                      <span style={{ fontSize:12,color:COLORS.textMuted }}>{d.team}</span>
                      <span style={{ fontSize:12,color:d.sanction==="Red Card"?COLORS.accentRed:d.sanction==="Yellow Card"?COLORS.accentGold:COLORS.textMuted,fontWeight:700 }}>{d.sanction}</span>
                      <StatusBadge status={d.status}/>
                      <span style={{ fontSize:12,color:COLORS.textMuted }}>{d.suspension_games>0?`${d.suspension_games} game${d.suspension_games>1?"s":""}`:"—"}</span>
                      <span style={{ fontSize:11,color:COLORS.textMuted }}>{d.reported_by}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    );
  };


  // ══════════════════════════════════════════════════════════════════════════
  const renderPage = () => {
    if (isSuperAdmin) {
      switch(activePage) {
        case "overview":     return <SuperAdminOverview/>;
        case "tournaments":  return <AdminTournamentsPage/>;
        case "teams":        return <AdminTeamsPage/>;
        case "disciplinary": return <DisciplinaryPage/>;
        case "admins":       return <AdminsPage/>;
        default:             return <SuperAdminOverview/>;
      }
    }
    switch(activePage) {
      case "overview":     return <AdminOverview/>;
      case "tournaments":  return <AdminTournamentsPage/>;
      case "teams":        return <AdminTeamsPage/>;
      case "matches":      return <AdminMatchesPage/>;
      case "disciplinary": return <DisciplinaryPage/>;
      default:             return <AdminOverview/>;
    }
  };

  const isInsideTournament = activePage === "tournaments" && activeTournament !== null;

  return (
    <div style={{ minHeight:"100vh",display:"flex",flexDirection:"column",background:COLORS.bg }}>
      <style>{`
        @keyframes slide-in-right {
          from { transform:translateX(100%);opacity:0; }
          to   { transform:translateX(0);opacity:1; }
        }
      `}</style>

      {/* TOP BAR */}
      <div style={{ background:"#060A14",borderBottom:`1px solid ${COLORS.border}`,padding:"0 24px",height:40,display:"flex",alignItems:"center",justifyContent:"space-between" }}>
        <div style={{ display:"flex",alignItems:"center",gap:8 }}>
          <span style={{ width:8,height:8,borderRadius:"50%",background:COLORS.accentGreen,display:"inline-block",animation:"pulse-dot 2s infinite" }}/>
          <span style={{ fontSize:11,color:COLORS.textMuted,fontFamily:"'JetBrains Mono'" }}>System Online</span>
        </div>
        <div style={{ display:"flex",alignItems:"center",gap:20 }}>
          <span style={{ fontSize:12,color:COLORS.textMuted,fontFamily:"'JetBrains Mono'" }}>✉ {user?.email||"admin@progame.com"}</span>
          {isSuperAdmin && <span style={{ padding:"2px 8px",borderRadius:4,background:"rgba(167,139,250,0.15)",color:"#A78BFA",fontSize:10,fontWeight:700,fontFamily:"'JetBrains Mono'",letterSpacing:"0.08em" }}>SUPER ADMIN</span>}
          <button onClick={onLogout} style={{ background:"none",border:"none",color:COLORS.textMuted,cursor:"pointer",display:"flex",alignItems:"center",gap:5,fontSize:12,fontFamily:"'DM Sans'" }}>
            <Icon name="logout" size={13} color={COLORS.textMuted}/> Sign Out
          </button>
        </div>
      </div>

      {/* NAV */}
      <nav style={{ background:COLORS.surface,borderBottom:`1px solid ${COLORS.border}`,padding:"0 24px",height:58,display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0 }}>
        <div style={{ display:"flex",alignItems:"center",gap:10 }}>
          <div style={{ width:30,height:30,background:`linear-gradient(135deg,${COLORS.accent},#0066FF)`,borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center" }}>
            <span style={{ color:"#fff",fontFamily:"'Bebas Neue'",fontSize:15,letterSpacing:1 }}>P</span>
          </div>
          <span style={{ fontFamily:"'Bebas Neue'",fontSize:20,letterSpacing:3,color:COLORS.text }}>PROGAME</span>
        </div>
        <div style={{ display:"flex",alignItems:"center",gap:10,padding:"6px 14px",background:COLORS.surfaceAlt,borderRadius:10,border:`1px solid ${COLORS.border}` }}>
          <div style={{ width:30,height:30,borderRadius:7,background:`linear-gradient(135deg,${COLORS.accent},#0066FF)`,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Bebas Neue'",fontSize:16,color:"#fff" }}>
            {(user?.name||"A")[0]}
          </div>
          <div>
            <div style={{ fontSize:13,fontWeight:700 }}>{user?.name||"Admin"}</div>
            <div style={{ fontSize:11,color:COLORS.textMuted }}>{isSuperAdmin?"Super Administrator":"Tournament Admin"}</div>
          </div>
        </div>
      </nav>

      <ScoreTicker/>

      {/* BODY */}
      <div style={{ display:"flex",flex:1,overflow:"hidden" }}>
        {/* SIDEBAR — hidden when inside a tournament detail */}
        {!isInsideTournament && (
          <aside style={{ width:192,background:COLORS.surface,borderRight:`1px solid ${COLORS.border}`,padding:"16px 10px",display:"flex",flexDirection:"column",gap:2,flexShrink:0,overflowY:"auto" }}>
            {sideLinks.map(({ id,label,icon }) => (
              <div key={id} className={`sidebar-link ${activePage===id?"active":""}`}
                onClick={() => { setActivePage(id); setSelectedItem(null); setSlidePanel(null); setActiveTournament(null); }}>
                <Icon name={icon} size={15} color={activePage===id?COLORS.accent:COLORS.textMuted}/>
                <span style={{ fontSize:13 }}>{label}</span>
              </div>
            ))}
            <div style={{ marginTop:"auto",paddingTop:16,borderTop:`1px solid ${COLORS.border}` }}>
              <div style={{ padding:"8px 10px" }}>
                <div style={{ fontSize:10,color:COLORS.textDim,fontFamily:"'JetBrains Mono'",letterSpacing:"0.06em" }}>PROGAME v3.0</div>
                <div style={{ fontSize:10,color:COLORS.textDim,marginTop:2 }}>© 2025 ProGame</div>
              </div>
            </div>
          </aside>
        )}

        {/* MAIN */}
        <main style={{ flex:1,padding:isInsideTournament?"0":"24px 28px",overflowY:isInsideTournament?"hidden":"auto",overflowX:"hidden",display:isInsideTournament?"flex":"block",flexDirection:isInsideTournament?"column":"unset" }}>
          {renderPage()}
        </main>
      </div>
    </div>
  );
};


// ─── TEAM MANAGER DASHBOARD ───────────────────────────────────────────────────
const TeamManagerDashboard = ({ onLogout, user }) => {
  const [activePage, setActivePage]         = useState("overview");
  const [slidePanel, setSlidePanel]         = useState(null);
  const [editingPlayer, setEditingPlayer]   = useState(null);
  const [showRegForm, setShowRegForm]       = useState(false);
  const [regStep, setRegStep]               = useState(1);
  const [selectedRegTourn, setSelectedRegTourn] = useState(null);

  // Mock registration state — in real app this comes from API
  const [teamStatus, setTeamStatus] = useState("not_registered"); // not_registered | pending | approved

  const sideLinks = [
    { id: "overview",  label: "Overview",  icon: "dashboard" },
    { id: "players",   label: "Players",   icon: "users"     },
    { id: "group",     label: "My Group",  icon: "trophy"    },
    { id: "matches",   label: "Matches",   icon: "match"     },
    { id: "rankings",  label: "Rankings",  icon: "chart"     },
  ];

  // Only Registration and Active tournaments visible to team managers
  const openTournaments = [
    { id:"1", name:"Nairobi Premier League 2025", sport:"Football", status:"Active",       closes:"Jun 1, 2025",  spots:5  },
    { id:"3", name:"Rugby Cup 2025",              sport:"Rugby",    status:"Registration", closes:"Sep 1, 2025",  spots:6  },
  ];

  const teamInfo = {
    name: user?.team_name || "Nairobi FC",
    tournament: "Nairobi Premier League 2025",
    sport: "Football",
    status: teamStatus === "approved" ? "Registered" : teamStatus === "pending" ? "Pending Approval" : "Not Registered",
    group: teamStatus === "approved" ? "Group A" : "TBD",
    registered_at: "Mar 17, 2026",
  };

  const mockPlayers = [
    { id:1,  name:"Player 1",  jersey:1,  position:"GK",  dob:"2000-01-15", id_number:"ID10000000" },
    { id:2,  name:"Player 2",  jersey:2,  position:"CB",  dob:"1999-03-22", id_number:"ID10000001" },
    { id:3,  name:"Player 3",  jersey:3,  position:"CB",  dob:"2001-07-10", id_number:"ID10000002" },
    { id:4,  name:"Player 4",  jersey:4,  position:"LB",  dob:"1998-11-05", id_number:"ID10000003" },
    { id:5,  name:"Player 5",  jersey:5,  position:"RB",  dob:"2002-04-18", id_number:"ID10000004" },
    { id:6,  name:"Player 6",  jersey:6,  position:"CM",  dob:"2000-08-30", id_number:"ID10000005" },
    { id:7,  name:"Player 7",  jersey:7,  position:"CM",  dob:"1999-12-12", id_number:"ID10000006" },
    { id:8,  name:"Player 8",  jersey:8,  position:"CAM", dob:"2001-02-28", id_number:"ID10000007" },
    { id:9,  name:"Player 9",  jersey:9,  position:"LW",  dob:"2003-05-17", id_number:"ID10000008" },
    { id:10, name:"Player 10", jersey:10, position:"RW",  dob:"1997-09-03", id_number:"ID10000009" },
    { id:11, name:"Player 11", jersey:11, position:"ST",  dob:"2000-06-25", id_number:"ID10000010" },
  ];

  const allGroups = [
    {
      letter:"A", isMine:true,
      teams:["Nairobi FC","Team Alpha","Team Beta","Team C"],
      standings:[
        { name:"Nairobi FC",  p:3,w:2,d:1,l:0,gf:6,ga:2,pts:7,mine:true  },
        { name:"Team Alpha",  p:3,w:2,d:0,l:1,gf:5,ga:3,pts:6,mine:false },
        { name:"Team Beta",   p:3,w:1,d:1,l:1,gf:4,ga:4,pts:4,mine:false },
        { name:"Team C",      p:3,w:0,d:0,l:3,gf:1,ga:7,pts:0,mine:false },
      ],
      fixtures:[
        { day:"Matchday 1 — Jun 8",  home:"Nairobi FC",  away:"Team Alpha",  hs:2,as:1,status:"Completed",venue:"Nairobi Stad.",mine:true  },
        { day:"Matchday 1 — Jun 8",  home:"Team Beta",   away:"Team C",      hs:2,as:0,status:"Completed",venue:"Kasarani",     mine:false },
        { day:"Matchday 2 — Jun 15", home:"Team Beta",   away:"Nairobi FC",  hs:1,as:2,status:"Completed",venue:"Kasarani",     mine:true  },
        { day:"Matchday 2 — Jun 15", home:"Team Alpha",  away:"Team C",      hs:1,as:1,status:"Completed",venue:"Nairobi Stad.",mine:false },
        { day:"Matchday 3 — Jun 22", home:"Nairobi FC",  away:"Team C",      hs:2,as:0,status:"Completed",venue:"Nairobi Stad.",mine:true  },
        { day:"Matchday 3 — Jun 22", home:"Team Alpha",  away:"Team Beta",   hs:0,as:0,status:"Scheduled",venue:"Kasarani",     mine:false },
        { day:"Matchday 4 — Jun 29", home:"Team Alpha",  away:"Nairobi FC",  hs:0,as:0,status:"Scheduled",venue:"Kasarani",     mine:true  },
        { day:"Matchday 4 — Jun 29", home:"Team Beta",   away:"Team C",      hs:0,as:0,status:"Scheduled",venue:"Nairobi Stad.",mine:false },
      ],
    },
    {
      letter:"B", isMine:false,
      teams:["Team D","Team E","Team F","Team G"],
      standings:[
        { name:"Team D",p:3,w:2,d:1,l:0,gf:7,ga:2,pts:7,mine:false },
        { name:"Team F",p:3,w:1,d:1,l:1,gf:4,ga:4,pts:4,mine:false },
        { name:"Team E",p:3,w:1,d:0,l:2,gf:3,ga:5,pts:3,mine:false },
        { name:"Team G",p:3,w:0,d:0,l:3,gf:2,ga:5,pts:0,mine:false },
      ],
    },
    {
      letter:"C", isMine:false,
      teams:["Team H","Team I","Team J","Team K"],
      standings:[
        { name:"Team H",p:3,w:3,d:0,l:0,gf:8,ga:1,pts:9,mine:false },
        { name:"Team J",p:3,w:1,d:1,l:1,gf:3,ga:4,pts:4,mine:false },
        { name:"Team I",p:3,w:1,d:0,l:2,gf:2,ga:4,pts:3,mine:false },
        { name:"Team K",p:3,w:0,d:1,l:2,gf:1,ga:5,pts:1,mine:false },
      ],
    },
  ];

  const myGroup  = allGroups.find(g => g.isMine);
  const myFixtures = myGroup?.fixtures?.filter(f => f.mine) || [];
  const nextMatch  = myFixtures.find(f => f.status === "Scheduled");

  // ── SHARED HELPERS ─────────────────────────────────────────────────────────
  const TMStatusBadge = ({ status }) => {
    const map = {
      "Registered":        { bg:"rgba(0,230,118,0.12)",  color:"#00E676" },
      "Approved":          { bg:"rgba(0,230,118,0.12)",  color:"#00E676" },
      "Completed":         { bg:"rgba(107,122,153,0.12)",color:"#6B7A99" },
      "Scheduled":         { bg:"rgba(0,212,255,0.12)",  color:"#00D4FF" },
      "Live":              { bg:"rgba(255,69,96,0.15)",  color:"#FF4560" },
      "Pending Approval":  { bg:"rgba(255,184,0,0.12)",  color:"#FFB800" },
      "Not Registered":    { bg:"rgba(107,122,153,0.12)",color:"#6B7A99" },
    };
    const s = map[status] || { bg:"rgba(107,122,153,0.12)",color:"#6B7A99" };
    return <span style={{ padding:"3px 10px",borderRadius:4,fontSize:11,fontWeight:700,background:s.bg,color:s.color,fontFamily:"'JetBrains Mono'",letterSpacing:"0.04em",whiteSpace:"nowrap" }}>{status}</span>;
  };

  const Field = ({ label, type="text", value, placeholder, options }) => (
    <div style={{ marginBottom:14 }}>
      <label style={{ display:"block",fontSize:11,color:COLORS.textMuted,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",fontFamily:"'JetBrains Mono'",marginBottom:6 }}>{label}</label>
      {options ? (
        <select defaultValue={value} style={{ width:"100%",padding:"10px 12px",background:COLORS.surfaceAlt,border:`1px solid ${COLORS.border}`,borderRadius:8,color:COLORS.text,fontSize:13,fontFamily:"'DM Sans'",outline:"none" }}>
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <input type={type} defaultValue={value} placeholder={placeholder}
          style={{ width:"100%",padding:"10px 12px",background:COLORS.surfaceAlt,border:`1px solid ${COLORS.border}`,borderRadius:8,color:COLORS.text,fontSize:13,fontFamily:"'DM Sans'",outline:"none",boxSizing:"border-box" }}
          onFocus={e => e.target.style.borderColor=COLORS.accent}
          onBlur={e => e.target.style.borderColor=COLORS.border}
        />
      )}
    </div>
  );

  const SlidePanel = ({ title, onClose, children }) => (
    <>
      <div onClick={onClose} style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",zIndex:200,backdropFilter:"blur(2px)" }}/>
      <div style={{ position:"fixed",top:0,right:0,bottom:0,width:"42%",minWidth:400,background:COLORS.surface,borderLeft:`1px solid ${COLORS.border}`,zIndex:201,display:"flex",flexDirection:"column",animation:"slide-in-right 0.3s ease forwards",overflowY:"auto" }}>
        <div style={{ padding:"20px 24px",borderBottom:`1px solid ${COLORS.border}`,display:"flex",justifyContent:"space-between",alignItems:"center",flexShrink:0 }}>
          <h3 style={{ fontFamily:"'Bebas Neue'",fontSize:20,letterSpacing:2,color:COLORS.text }}>{title}</h3>
          <button onClick={onClose} style={{ background:"none",border:"none",cursor:"pointer" }}><Icon name="close" size={20} color={COLORS.textMuted}/></button>
        </div>
        <div style={{ padding:24,flex:1 }}>{children}</div>
      </div>
    </>
  );

  // ── STEP INDICATOR ─────────────────────────────────────────────────────────
  const StepIndicator = ({ current, steps }) => (
    <div style={{ display:"flex",alignItems:"center",gap:0,marginBottom:20 }}>
      {steps.map((s,i) => (
        <React.Fragment key={s}>
          <div style={{ display:"flex",alignItems:"center",gap:6 }}>
            <div style={{ width:24,height:24,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,flexShrink:0,background:i+1<=current?"rgba(0,212,255,0.15)":COLORS.surfaceAlt,border:`1px solid ${i+1<=current?COLORS.accent:COLORS.border}`,color:i+1<=current?COLORS.accent:COLORS.textMuted }}>{i+1}</div>
            <span style={{ fontSize:11,color:i+1<=current?COLORS.accent:COLORS.textMuted,whiteSpace:"nowrap" }}>{s}</span>
          </div>
          {i < steps.length-1 && <div style={{ height:1,flex:1,background:i+1<current?COLORS.accent:COLORS.border,margin:"0 8px" }}/>}
        </React.Fragment>
      ))}
    </div>
  );

  // ── REGISTRATION FORM ──────────────────────────────────────────────────────
  const RegistrationForm = () => {
    const steps = ["Tournament","Team info","Officials","Players","Submit"];
    return (
      <div className="animate-in">
        <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:20 }}>
          <button onClick={() => setShowRegForm(false)} className="btn-ghost" style={{ padding:"6px 14px",fontSize:12 }}>← Back</button>
          <div>
            <h2 style={{ fontFamily:"'Bebas Neue'",fontSize:26,letterSpacing:3,color:COLORS.text }}>REGISTER TEAM</h2>
            <p style={{ fontSize:12,color:COLORS.textMuted }}>{teamInfo.name}</p>
          </div>
        </div>

        <StepIndicator current={regStep} steps={steps}/>

        {/* Step 1 — Select tournament */}
        {regStep === 1 && (
          <div className="animate-in">
            <div className="card" style={{ padding:20,marginBottom:14 }}>
              <div style={{ fontSize:13,fontWeight:700,color:COLORS.text,marginBottom:12 }}>Select a tournament to register in</div>
              {openTournaments.map((t,i) => (
                <div key={t.id} onClick={() => setSelectedRegTourn(t)}
                  style={{ padding:"12px 14px",borderRadius:10,border:`1.5px solid ${selectedRegTourn?.id===t.id?COLORS.accent:COLORS.border}`,background:selectedRegTourn?.id===t.id?"rgba(0,212,255,0.06)":COLORS.surfaceAlt,cursor:"pointer",marginBottom:8,transition:"all 0.15s" }}>
                  <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:6 }}>
                    <div style={{ fontSize:13,fontWeight:700,color:selectedRegTourn?.id===t.id?COLORS.accent:COLORS.text }}>{t.name}</div>
                    <span style={{ padding:"2px 8px",borderRadius:4,fontSize:10,fontWeight:700,background:"rgba(0,212,255,0.12)",color:COLORS.accent,fontFamily:"'JetBrains Mono'" }}>{t.status}</span>
                  </div>
                  <div style={{ display:"flex",gap:16,fontSize:11,color:COLORS.textMuted }}>
                    <span>⚽ {t.sport}</span>
                    <span>📅 Closes {t.closes}</span>
                    <span>🏟 {t.spots} spots remaining</span>
                  </div>
                </div>
              ))}
              <div style={{ padding:"10px 12px",background:COLORS.surfaceAlt,borderRadius:8,fontSize:11,color:COLORS.textMuted,marginTop:4 }}>
                Only Registration and Active tournaments are shown. Draft tournaments are not available for registration.
              </div>
            </div>
            <div style={{ display:"flex",gap:10 }}>
              <button className="btn-primary" disabled={!selectedRegTourn} onClick={() => setRegStep(2)} style={{ flex:1,opacity:selectedRegTourn?1:0.5 }}>Continue → Team Info</button>
              <button className="btn-ghost" onClick={() => setShowRegForm(false)} style={{ flex:"0 0 100px" }}>Cancel</button>
            </div>
          </div>
        )}

        {/* Step 2 — Team info */}
        {regStep === 2 && (
          <div className="animate-in">
            <div className="card" style={{ padding:20,marginBottom:14 }}>
              <div style={{ padding:"8px 12px",background:"rgba(0,212,255,0.08)",border:`1px solid rgba(0,212,255,0.2)`,borderRadius:8,marginBottom:16,fontSize:12,color:COLORS.accent }}>
                Registering for: {selectedRegTourn?.name}
              </div>
              <Field label="Team Name" value={teamInfo.name} placeholder="Your team name"/>
              <Field label="Sport" options={[selectedRegTourn?.sport||"Football"]}/>
              <Field label="Home Ground" placeholder="e.g. Nairobi Stadium"/>
            </div>
            <div style={{ display:"flex",gap:10 }}>
              <button className="btn-ghost" onClick={() => setRegStep(1)} style={{ flex:"0 0 100px" }}>← Back</button>
              <button className="btn-primary" onClick={() => setRegStep(3)} style={{ flex:1 }}>Continue → Officials</button>
            </div>
          </div>
        )}

        {/* Step 3 — Officials */}
        {regStep === 3 && (
          <div className="animate-in">
            <div className="card" style={{ padding:20,marginBottom:14 }}>
              <div style={{ fontSize:13,fontWeight:700,color:COLORS.text,marginBottom:14 }}>Team officials</div>
              <div style={{ background:COLORS.surfaceAlt,borderRadius:8,padding:14,marginBottom:10 }}>
                <div style={{ fontSize:11,color:COLORS.textMuted,fontWeight:700,marginBottom:10,textTransform:"uppercase",letterSpacing:"0.06em",fontFamily:"'JetBrains Mono'" }}>Head Coach</div>
                <Field label="Full Name" value="Coach Kamau" placeholder="Coach name"/>
                <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10 }}>
                  <Field label="Phone" value="+254721000001" type="tel"/>
                  <Field label="Email" value="kamau@nairobifc.co.ke" type="email"/>
                </div>
              </div>
              <div style={{ background:COLORS.surfaceAlt,borderRadius:8,padding:14,marginBottom:10 }}>
                <div style={{ fontSize:11,color:COLORS.textMuted,fontWeight:700,marginBottom:10,textTransform:"uppercase",letterSpacing:"0.06em",fontFamily:"'JetBrains Mono'" }}>Team Manager</div>
                <Field label="Full Name" value="Manager Njoroge" placeholder="Manager name"/>
                <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10 }}>
                  <Field label="Phone" value="+254721000002" type="tel"/>
                  <Field label="Email" placeholder="manager@team.com" type="email"/>
                </div>
              </div>
              <div style={{ background:COLORS.surfaceAlt,borderRadius:8,padding:14 }}>
                <div style={{ fontSize:11,color:COLORS.textMuted,fontWeight:700,marginBottom:10,textTransform:"uppercase",letterSpacing:"0.06em",fontFamily:"'JetBrains Mono'" }}>Doctor / Physio</div>
                <Field label="Full Name" placeholder="Doctor name"/>
                <Field label="Phone" placeholder="+254..." type="tel"/>
              </div>
            </div>
            <div style={{ display:"flex",gap:10 }}>
              <button className="btn-ghost" onClick={() => setRegStep(2)} style={{ flex:"0 0 100px" }}>← Back</button>
              <button className="btn-primary" onClick={() => setRegStep(4)} style={{ flex:1 }}>Continue → Players</button>
            </div>
          </div>
        )}

        {/* Step 4 — Players */}
        {regStep === 4 && (
          <div className="animate-in">
            <div style={{ padding:"10px 14px",background:"rgba(255,184,0,0.08)",border:`1px solid rgba(255,184,0,0.25)`,borderRadius:8,marginBottom:14,fontSize:12,color:COLORS.accentGold }}>
              ⚠️ Player ID numbers and DOB are verified by the Admin. Ensure all information is accurate. Duplicate players across teams in the same tournament will be blocked.
            </div>
            {mockPlayers.slice(0,3).map((p,i) => (
              <div key={p.id} style={{ background:COLORS.surface,border:`1px solid ${COLORS.border}`,borderRadius:10,padding:"12px 14px",marginBottom:10 }}>
                <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:10 }}>
                  <div style={{ width:28,height:28,borderRadius:"50%",background:"rgba(0,212,255,0.12)",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'JetBrains Mono'",fontSize:12,fontWeight:700,color:COLORS.accent,flexShrink:0 }}>{i+1}</div>
                  <span style={{ fontSize:12,fontWeight:700,color:COLORS.text }}>Player {i+1}</span>
                </div>
                <div style={{ display:"grid",gridTemplateColumns:"1fr 80px 80px",gap:8 }}>
                  <Field label="Full Name" value={p.name} placeholder="Player name"/>
                  <Field label="Jersey #" value={p.jersey} type="number"/>
                  <Field label="Position" options={["GK","CB","LB","RB","CM","CAM","LW","RW","ST"]}/>
                </div>
                <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:8 }}>
                  <Field label="Date of Birth" value={p.dob} type="date"/>
                  <Field label="ID / Passport No." value={p.id_number} placeholder="ID number"/>
                </div>
                <div style={{ display:"flex",gap:8 }}>
                  <label style={{ flex:1,padding:"7px 0",borderRadius:7,border:`1px dashed ${COLORS.border}`,background:COLORS.surfaceAlt,color:COLORS.textMuted,fontSize:11,cursor:"pointer",textAlign:"center" }}>
                    📁 Upload Photo<input type="file" accept="image/*" style={{ display:"none" }}/>
                  </label>
                  <label style={{ flex:1,padding:"7px 0",borderRadius:7,border:`1px dashed ${COLORS.border}`,background:COLORS.surfaceAlt,color:COLORS.textMuted,fontSize:11,cursor:"pointer",textAlign:"center" }}>
                    📷 Camera<input type="file" accept="image/*" capture="environment" style={{ display:"none" }}/>
                  </label>
                </div>
              </div>
            ))}
            <button style={{ width:"100%",padding:"10px",borderRadius:8,border:`1px dashed ${COLORS.border}`,background:"transparent",color:COLORS.textMuted,fontSize:12,cursor:"pointer",marginBottom:14,fontFamily:"'DM Sans'" }}>
              + Add another player
            </button>
            <div style={{ display:"flex",gap:10 }}>
              <button className="btn-ghost" onClick={() => setRegStep(3)} style={{ flex:"0 0 100px" }}>← Back</button>
              <button className="btn-primary" onClick={() => setRegStep(5)} style={{ flex:1 }}>Review & Submit</button>
            </div>
          </div>
        )}

        {/* Step 5 — Submit */}
        {regStep === 5 && (
          <div className="animate-in">
            <div className="card" style={{ padding:20,marginBottom:14 }}>
              <div style={{ fontSize:13,fontWeight:700,color:COLORS.text,marginBottom:16 }}>Registration summary</div>
              {[
                { label:"Tournament",     value:selectedRegTourn?.name    },
                { label:"Team",           value:teamInfo.name             },
                { label:"Head Coach",     value:"Coach Kamau"             },
                { label:"Team Manager",   value:"Manager Njoroge"         },
                { label:"Players added",  value:`${mockPlayers.slice(0,3).length} players` },
              ].map((r,i) => (
                <div key={i} style={{ display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:`1px solid ${COLORS.border}`,fontSize:13 }}>
                  <span style={{ color:COLORS.textMuted }}>{r.label}</span>
                  <span style={{ color:COLORS.text,fontWeight:600 }}>{r.value}</span>
                </div>
              ))}
            </div>
            <div style={{ padding:"12px 14px",background:"rgba(255,184,0,0.08)",border:`1px solid rgba(255,184,0,0.25)`,borderRadius:8,marginBottom:16,fontSize:12,color:COLORS.accentGold }}>
              ⚠️ After submitting, your registration will show as Pending until the tournament admin reviews and approves it.
            </div>
            <div style={{ display:"flex",gap:10 }}>
              <button className="btn-ghost" onClick={() => setRegStep(4)} style={{ flex:"0 0 100px" }}>← Back</button>
              <button className="btn-primary" style={{ flex:1 }} onClick={() => { setTeamStatus("pending"); setShowRegForm(false); setRegStep(1); }}>
                Submit Registration
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  // ══════════════════════════════════════════════════════════════════════════
  // PAGE: OVERVIEW
  // ══════════════════════════════════════════════════════════════════════════
  const OverviewPage = () => {
    if (showRegForm) return <RegistrationForm/>;

    return (
      <div className="animate-in">
        <div style={{ marginBottom:20 }}>
          <h2 style={{ fontFamily:"'Bebas Neue'",fontSize:30,letterSpacing:3,color:COLORS.text }}>OVERVIEW</h2>
          <p style={{ fontSize:13,color:COLORS.textMuted }}>Welcome, {user?.name||"Team Manager"}</p>
        </div>

        {/* Registration banner — only if not yet registered */}
        {teamStatus === "not_registered" && (
          <div style={{ padding:"14px 18px",background:"rgba(0,212,255,0.08)",border:`1px solid rgba(0,212,255,0.2)`,borderRadius:12,marginBottom:14,display:"flex",justifyContent:"space-between",alignItems:"center" }}>
            <div>
              <div style={{ fontSize:13,fontWeight:700,color:COLORS.accent,marginBottom:4 }}>Tournament registration is open</div>
              {openTournaments.map(t => (
                <div key={t.id} style={{ fontSize:11,color:COLORS.textMuted }}>{t.name} · Closes {t.closes}</div>
              ))}
            </div>
            <button className="btn-primary" onClick={() => setShowRegForm(true)} style={{ padding:"10px 20px",whiteSpace:"nowrap" }}>
              Register Team →
            </button>
          </div>
        )}

        {/* Pending banner */}
        {teamStatus === "pending" && (
          <div style={{ padding:"12px 16px",background:"rgba(255,184,0,0.08)",border:`1px solid rgba(255,184,0,0.25)`,borderRadius:12,marginBottom:14,display:"flex",justifyContent:"space-between",alignItems:"center" }}>
            <div>
              <div style={{ fontSize:13,fontWeight:700,color:COLORS.accentGold,marginBottom:3 }}>Registration submitted — awaiting approval</div>
              <div style={{ fontSize:11,color:COLORS.textMuted }}>{selectedRegTourn?.name || openTournaments[0]?.name} · Submitted {new Date().toLocaleDateString("en-GB")}</div>
            </div>
            <TMStatusBadge status="Pending Approval"/>
          </div>
        )}

        {/* Approved banner */}
        {teamStatus === "approved" && (
          <div style={{ padding:"12px 16px",background:"rgba(0,230,118,0.08)",border:`1px solid rgba(0,230,118,0.2)`,borderRadius:12,marginBottom:14,display:"flex",justifyContent:"space-between",alignItems:"center" }}>
            <div>
              <div style={{ fontSize:13,fontWeight:700,color:COLORS.accentGreen,marginBottom:3 }}>Registration approved!</div>
              <div style={{ fontSize:11,color:COLORS.textMuted }}>{teamInfo.tournament} · Approved by Admin</div>
            </div>
            <TMStatusBadge status="Registered"/>
          </div>
        )}

        {/* Team card */}
        <div className="card" style={{ padding:20,marginBottom:12 }}>
          <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14 }}>
            <div>
              <div style={{ fontSize:11,color:COLORS.textMuted,marginBottom:4 }}>Your team</div>
              <div style={{ fontFamily:"'Bebas Neue'",fontSize:28,letterSpacing:2,color:COLORS.text }}>{teamInfo.name}</div>
              <div style={{ fontSize:12,color:COLORS.textMuted,marginTop:2 }}>{teamInfo.sport}</div>
            </div>
            <TMStatusBadge status={teamInfo.status}/>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10 }}>
            {[
              { label:"Tournament", value:teamStatus==="not_registered"?"—":teamInfo.tournament, color:COLORS.accent, small:true },
              { label:"Group",      value:teamInfo.group,                                         color:COLORS.accentGold },
              { label:"Players",    value:`${mockPlayers.length}`,                                color:"#A78BFA"         },
            ].map((item,i) => (
              <div key={i} style={{ background:COLORS.surfaceAlt,borderRadius:8,padding:"12px 14px",border:`1px solid ${COLORS.border}` }}>
                <div style={{ fontSize:11,color:COLORS.textMuted,marginBottom:4 }}>{item.label}</div>
                <div style={{ fontSize:item.small?11:16,fontWeight:700,color:item.color }}>{item.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Next match — only if approved */}
        {teamStatus === "approved" && nextMatch && (
          <div className="card" style={{ padding:16,marginBottom:12 }}>
            <div style={{ fontSize:11,color:COLORS.textMuted,fontWeight:700,marginBottom:10 }}>NEXT MATCH</div>
            <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between" }}>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:14,fontWeight:700 }}>{nextMatch.home}</div>
                <div style={{ fontSize:11,color:COLORS.textMuted }}>Home</div>
              </div>
              <div style={{ textAlign:"center",padding:"8px 16px",background:COLORS.surfaceAlt,borderRadius:8,margin:"0 12px" }}>
                <div style={{ fontFamily:"'Bebas Neue'",fontSize:18,color:COLORS.accent,letterSpacing:2 }}>VS</div>
                <div style={{ fontSize:11,color:COLORS.textMuted }}>{nextMatch.day?.split("—")[1]?.trim()}</div>
                <div style={{ fontSize:11,color:COLORS.textMuted }}>{nextMatch.venue}</div>
              </div>
              <div style={{ flex:1,textAlign:"right" }}>
                <div style={{ fontSize:14,fontWeight:700,color:COLORS.accent }}>{nextMatch.away}</div>
                <div style={{ fontSize:11,color:COLORS.textMuted }}>Away</div>
              </div>
            </div>
          </div>
        )}

        {/* Quick nav */}
        <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
          {[
            { label:"View and manage players",           icon:"users",  page:"players",  color:COLORS.accent                                        },
            { label:"View group fixtures and standings",  icon:"trophy", page:"group",    color:COLORS.accentGold, hide:teamStatus==="not_registered" },
            { label:"View match scores",                  icon:"match",  page:"matches",  color:COLORS.accentRed,  hide:teamStatus==="not_registered" },
            { label:"View rankings",                      icon:"chart",  page:"rankings", color:"#A78BFA",         hide:teamStatus==="not_registered" },
          ].filter(a => !a.hide).map((a,i) => (
            <button key={i} onClick={() => setActivePage(a.page)} style={{ display:"flex",alignItems:"center",gap:12,padding:"12px 14px",borderRadius:8,border:`1px solid ${COLORS.border}`,background:"transparent",color:COLORS.text,cursor:"pointer",fontFamily:"'DM Sans'",fontSize:13,fontWeight:500,textAlign:"left",transition:"all 0.15s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor=a.color; e.currentTarget.style.background=`${a.color}10`; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor=COLORS.border; e.currentTarget.style.background="transparent"; }}>
              <div style={{ width:30,height:30,borderRadius:7,background:`${a.color}18`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                <Icon name={a.icon} size={14} color={a.color}/>
              </div>
              {a.label}
            </button>
          ))}
          {teamStatus === "not_registered" && (
            <button onClick={() => setShowRegForm(true)} style={{ display:"flex",alignItems:"center",gap:12,padding:"12px 14px",borderRadius:8,border:`1px dashed ${COLORS.accent}`,background:"rgba(0,212,255,0.05)",color:COLORS.accent,cursor:"pointer",fontFamily:"'DM Sans'",fontSize:13,fontWeight:600,textAlign:"left" }}>
              <div style={{ width:30,height:30,borderRadius:7,background:"rgba(0,212,255,0.15)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                <Icon name="plus" size={14} color={COLORS.accent}/>
              </div>
              Register team in a tournament
            </button>
          )}
        </div>

        {/* Demo buttons — for testing the flow */}
        <div style={{ marginTop:20,padding:"10px 14px",background:COLORS.surfaceAlt,borderRadius:8,fontSize:11,color:COLORS.textMuted }}>
          <div style={{ marginBottom:6,fontWeight:700 }}>Demo: simulate status change</div>
          <div style={{ display:"flex",gap:8 }}>
            <button onClick={() => setTeamStatus("not_registered")} style={{ padding:"4px 10px",borderRadius:5,border:`1px solid ${COLORS.border}`,background:"transparent",color:COLORS.textMuted,fontSize:11,cursor:"pointer" }}>Not Registered</button>
            <button onClick={() => setTeamStatus("pending")} style={{ padding:"4px 10px",borderRadius:5,border:`1px solid ${COLORS.accentGold}`,background:"transparent",color:COLORS.accentGold,fontSize:11,cursor:"pointer" }}>Pending</button>
            <button onClick={() => setTeamStatus("approved")} style={{ padding:"4px 10px",borderRadius:5,border:`1px solid ${COLORS.accentGreen}`,background:"transparent",color:COLORS.accentGreen,fontSize:11,cursor:"pointer" }}>Approved</button>
          </div>
        </div>
      </div>
    );
  };

  // ══════════════════════════════════════════════════════════════════════════
  // PAGE: PLAYERS
  // ══════════════════════════════════════════════════════════════════════════
  const PlayersPage = () => (
    <div className="animate-in">
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20 }}>
        <div>
          <h2 style={{ fontFamily:"'Bebas Neue'",fontSize:30,letterSpacing:3,color:COLORS.text }}>PLAYERS</h2>
          <p style={{ fontSize:13,color:COLORS.textMuted }}>{teamInfo.name} · {mockPlayers.length} players</p>
        </div>
        <button className="btn-primary" onClick={() => { setEditingPlayer(null); setSlidePanel("add-player"); }} style={{ display:"flex",alignItems:"center",gap:8,padding:"10px 18px" }}>
          <Icon name="plus" size={14} color={COLORS.bg}/> Add Player
        </button>
      </div>
      <div className="card" style={{ overflow:"hidden" }}>
        <div style={{ display:"grid",gridTemplateColumns:"36px 1fr 80px 60px 60px",padding:"0 16px",height:40,alignItems:"center",background:COLORS.surfaceAlt,borderBottom:`1px solid ${COLORS.border}` }}>
          {["#","Name","Position","Jersey","Action"].map(h => (
            <span key={h} style={{ fontSize:11,color:COLORS.textMuted,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",fontFamily:"'JetBrains Mono'" }}>{h}</span>
          ))}
        </div>
        {mockPlayers.map((p,i) => (
          <div key={p.id} style={{ display:"grid",gridTemplateColumns:"36px 1fr 80px 60px 60px",alignItems:"center",padding:"0 16px",height:50,borderBottom:`1px solid ${COLORS.border}`,background:i%2===0?"transparent":COLORS.surfaceAlt }}>
            <span style={{ fontSize:12,color:COLORS.textDim,fontFamily:"'JetBrains Mono'" }}>{i+1}</span>
            <span style={{ fontSize:13,fontWeight:600,color:COLORS.text }}>{p.name}</span>
            <span style={{ fontSize:12,color:COLORS.textMuted }}>{p.position}</span>
            <div style={{ width:28,height:28,borderRadius:"50%",background:"rgba(0,212,255,0.12)",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'JetBrains Mono'",fontSize:12,fontWeight:700,color:COLORS.accent }}>{p.jersey}</div>
            <button onClick={() => { setEditingPlayer(p); setSlidePanel("edit-player"); }} style={{ padding:"3px 10px",borderRadius:5,border:`1px solid ${COLORS.border}`,background:"transparent",color:COLORS.textMuted,fontSize:11,cursor:"pointer",fontFamily:"'DM Sans'" }}>Edit</button>
          </div>
        ))}
      </div>
      {(slidePanel==="add-player"||slidePanel==="edit-player") && (
        <SlidePanel title={slidePanel==="add-player"?"ADD PLAYER":"EDIT PLAYER"} onClose={() => setSlidePanel(null)}>
          <Field label="Full Name" placeholder="Player full name" value={editingPlayer?.name}/>
          <Field label="Jersey Number" type="number" placeholder="e.g. 9" value={editingPlayer?.jersey}/>
          <Field label="Position" options={["GK","CB","LB","RB","CM","CAM","CDM","LW","RW","ST","LM","RM"]} value={editingPlayer?.position}/>
          <Field label="Date of Birth" type="date" value={editingPlayer?.dob}/>
          <Field label="ID / Passport Number" placeholder="National ID or Passport" value={editingPlayer?.id_number}/>
          <div style={{ marginBottom:14 }}>
            <label style={{ display:"block",fontSize:11,color:COLORS.textMuted,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",fontFamily:"'JetBrains Mono'",marginBottom:8 }}>Player Photo</label>
            <div style={{ display:"flex",gap:10 }}>
              <label style={{ flex:1,padding:"10px 0",borderRadius:8,border:`1px dashed ${COLORS.border}`,background:COLORS.surfaceAlt,color:COLORS.textMuted,fontSize:12,cursor:"pointer",textAlign:"center" }}>
                📁 Upload File<input type="file" accept="image/*" style={{ display:"none" }}/>
              </label>
              <label style={{ flex:1,padding:"10px 0",borderRadius:8,border:`1px dashed ${COLORS.border}`,background:COLORS.surfaceAlt,color:COLORS.textMuted,fontSize:12,cursor:"pointer",textAlign:"center" }}>
                📷 Use Camera<input type="file" accept="image/*" capture="environment" style={{ display:"none" }}/>
              </label>
            </div>
          </div>
          <div style={{ padding:"10px 14px",background:"rgba(255,184,0,0.08)",border:`1px solid rgba(255,184,0,0.25)`,borderRadius:8,marginBottom:20,fontSize:12,color:COLORS.accentGold }}>
            ⚠️ ID number and date of birth are verified by Admin. Ensure accuracy.
          </div>
          <div style={{ display:"flex",gap:10 }}>
            <button className="btn-primary" style={{ flex:1 }}>{slidePanel==="add-player"?"Add Player":"Save Changes"}</button>
            <button className="btn-ghost" onClick={() => setSlidePanel(null)} style={{ flex:1 }}>Cancel</button>
          </div>
        </SlidePanel>
      )}
    </div>
  );

  // ══════════════════════════════════════════════════════════════════════════
  // PAGE: GROUP
  // ══════════════════════════════════════════════════════════════════════════
  const StandingsTable = ({ standings }) => (
    <div style={{ overflow:"hidden" }}>
      <div style={{ display:"grid",gridTemplateColumns:"20px 1fr 32px 32px 32px 32px 32px 32px 40px",padding:"7px 12px",background:COLORS.surfaceAlt,borderBottom:`1px solid ${COLORS.border}` }}>
        {["#","Team","P","W","D","L","GF","GA","Pts"].map(h => (
          <span key={h} style={{ fontSize:10,color:COLORS.textMuted,fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",fontFamily:"'JetBrains Mono'",textAlign:h!=="Team"?"center":"left" }}>{h}</span>
        ))}
      </div>
      {standings.map((t,i) => (
        <div key={i} style={{ display:"grid",gridTemplateColumns:"20px 1fr 32px 32px 32px 32px 32px 32px 40px",padding:"8px 12px",borderBottom:`1px solid ${COLORS.border}`,background:t.mine?"rgba(0,212,255,0.06)":i%2===0?"transparent":COLORS.surfaceAlt,borderLeft:t.mine?`3px solid ${COLORS.accent}`:"3px solid transparent" }}>
          <span style={{ fontSize:12,color:COLORS.textDim }}>{i+1}</span>
          <span style={{ fontSize:13,fontWeight:t.mine?700:500,color:t.mine?COLORS.accent:COLORS.text }}>{t.name}{t.mine?" ★":""}</span>
          {[t.p,t.w,t.d,t.l,t.gf,t.ga].map((v,j) => (
            <span key={j} style={{ fontSize:12,color:COLORS.textMuted,textAlign:"center" }}>{v}</span>
          ))}
          <span style={{ fontFamily:"'Bebas Neue'",fontSize:18,color:t.mine?COLORS.accent:COLORS.text,textAlign:"center",letterSpacing:1 }}>{t.pts}</span>
        </div>
      ))}
    </div>
  );

  const GroupPage = () => (
    <div className="animate-in">
      <div style={{ marginBottom:20 }}>
        <h2 style={{ fontFamily:"'Bebas Neue'",fontSize:30,letterSpacing:3,color:COLORS.text }}>MY GROUP</h2>
        <p style={{ fontSize:13,color:COLORS.textMuted }}>{teamInfo.tournament} · All groups</p>
      </div>
      {allGroups.map((g,gi) => (
        <div key={gi}>
          {gi===0 && <div style={{ fontSize:11,fontWeight:700,color:COLORS.accent,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:8,fontFamily:"'JetBrains Mono'" }}>Your group</div>}
          {gi===1 && <div style={{ fontSize:11,fontWeight:700,color:COLORS.textMuted,textTransform:"uppercase",letterSpacing:"0.06em",margin:"20px 0 8px",fontFamily:"'JetBrains Mono'" }}>Other groups</div>}
          <div style={{ background:COLORS.surface,border:g.isMine?`2px solid ${COLORS.accent}`:`1px solid ${COLORS.border}`,borderRadius:12,overflow:"hidden",marginBottom:16 }}>
            <div style={{ display:"flex",alignItems:"center",gap:14,padding:"14px 16px",borderBottom:`1px solid ${COLORS.border}`,background:g.isMine?"rgba(0,212,255,0.06)":COLORS.surfaceAlt }}>
              <div style={{ width:42,height:42,borderRadius:10,background:g.isMine?"rgba(0,212,255,0.15)":COLORS.surfaceAlt,border:g.isMine?`2px solid ${COLORS.accent}`:`1px solid ${COLORS.border}`,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Bebas Neue'",fontSize:22,color:g.isMine?COLORS.accent:COLORS.textMuted,letterSpacing:1,flexShrink:0 }}>
                {g.letter}
              </div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:15,fontWeight:700,color:COLORS.text }}>Group {g.letter}</div>
                <div style={{ fontSize:11,color:COLORS.textMuted }}>{g.teams.length} teams · Round-robin · Top 2 advance</div>
              </div>
              {g.isMine && <span style={{ padding:"3px 10px",borderRadius:4,background:"rgba(0,212,255,0.12)",color:COLORS.accent,fontSize:11,fontWeight:700,fontFamily:"'JetBrains Mono'" }}>Your group</span>}
            </div>
            {/* Teams grid */}
            <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",borderBottom:`1px solid ${COLORS.border}` }}>
              {g.teams.map((t,ti) => {
                const isMyTeam = t===teamInfo.name;
                return (
                  <div key={ti} style={{ padding:"10px 14px",display:"flex",alignItems:"center",gap:8,borderRight:ti%2===0?`1px solid ${COLORS.border}`:"none",borderTop:ti>=2?`1px solid ${COLORS.border}`:"none",background:isMyTeam?"rgba(0,212,255,0.06)":"transparent" }}>
                    <div style={{ width:28,height:28,borderRadius:6,background:isMyTeam?"rgba(0,212,255,0.15)":COLORS.surfaceAlt,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:700,color:isMyTeam?COLORS.accent:COLORS.textMuted,border:isMyTeam?`1.5px solid ${COLORS.accent}`:`1px solid ${COLORS.border}`,flexShrink:0 }}>
                      {t.split(" ").map(w=>w[0]).join("").slice(0,2)}
                    </div>
                    <div>
                      <div style={{ fontSize:12,fontWeight:isMyTeam?700:500,color:isMyTeam?COLORS.accent:COLORS.text }}>{t}{isMyTeam?" ★":""}</div>
                      {isMyTeam && <div style={{ fontSize:10,color:COLORS.textMuted }}>Your team</div>}
                    </div>
                  </div>
                );
              })}
            </div>
            <StandingsTable standings={g.standings}/>
            {/* Fixtures — only for my group */}
            {g.isMine && g.fixtures && (
              <div style={{ padding:"14px 16px",borderTop:`1px solid ${COLORS.border}` }}>
                <div style={{ fontSize:12,fontWeight:700,color:COLORS.textMuted,marginBottom:12,textTransform:"uppercase",letterSpacing:"0.06em",fontFamily:"'JetBrains Mono'" }}>Group A fixtures</div>
                {(() => {
                  const days = [...new Set(g.fixtures.map(f=>f.day))];
                  return days.map(day => (
                    <div key={day}>
                      <div style={{ fontSize:11,color:COLORS.textMuted,fontWeight:700,padding:"8px 0 6px",borderBottom:`1px solid ${COLORS.border}`,marginBottom:8 }}>{day}</div>
                      {g.fixtures.filter(f=>f.day===day).map((f,fi) => (
                        <div key={fi} style={{ background:COLORS.surfaceAlt,borderRadius:8,padding:"10px 14px",marginBottom:6,borderLeft:f.mine?`3px solid ${COLORS.accent}`:"3px solid transparent" }}>
                          <div style={{ display:"flex",justifyContent:"space-between",marginBottom:6 }}>
                            <span style={{ fontSize:11,color:f.mine?COLORS.accent:COLORS.textMuted }}>{f.venue}{f.mine?" · Your match":""}</span>
                            <span style={{ padding:"2px 8px",borderRadius:4,fontSize:10,fontWeight:700,background:f.status==="Completed"?"rgba(107,122,153,0.12)":"rgba(0,212,255,0.12)",color:f.status==="Completed"?COLORS.textMuted:COLORS.accent,fontFamily:"'JetBrains Mono'" }}>{f.status}</span>
                          </div>
                          <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between" }}>
                            <span style={{ fontSize:13,fontWeight:f.home===teamInfo.name?700:500,color:f.home===teamInfo.name?COLORS.accent:COLORS.text }}>{f.home}</span>
                            <div style={{ padding:"4px 14px",background:COLORS.surface,borderRadius:6,textAlign:"center",margin:"0 10px" }}>
                              {f.status==="Completed"
                                ? <span style={{ fontFamily:"'Bebas Neue'",fontSize:20,color:COLORS.text,letterSpacing:2 }}>{f.hs} — {f.as}</span>
                                : <span style={{ fontFamily:"'Bebas Neue'",fontSize:16,color:COLORS.textMuted,letterSpacing:2 }}>VS</span>
                              }
                            </div>
                            <span style={{ fontSize:13,fontWeight:f.away===teamInfo.name?700:500,color:f.away===teamInfo.name?COLORS.accent:COLORS.text }}>{f.away}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ));
                })()}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  // ══════════════════════════════════════════════════════════════════════════
  // PAGE: MATCHES
  // ══════════════════════════════════════════════════════════════════════════
  const MatchesPage = () => (
    <div className="animate-in">
      <div style={{ marginBottom:20 }}>
        <h2 style={{ fontFamily:"'Bebas Neue'",fontSize:30,letterSpacing:3,color:COLORS.text }}>MATCHES</h2>
        <p style={{ fontSize:13,color:COLORS.textMuted }}>{teamInfo.name} · all fixtures and scores</p>
      </div>
      <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
        {myFixtures.map((m,i) => {
          const iHome = m.home===teamInfo.name;
          const ms=iHome?m.hs:m.as, os=iHome?m.as:m.hs;
          const won=m.status==="Completed"&&ms>os;
          const lost=m.status==="Completed"&&ms<os;
          const drawn=m.status==="Completed"&&ms===os;
          const rc=won?COLORS.accentGreen:lost?COLORS.accentRed:drawn?COLORS.accentGold:COLORS.accent;
          const rl=won?"W":lost?"L":drawn?"D":"";
          return (
            <div key={i} className="card" style={{ padding:"16px 20px",borderLeft:m.status==="Live"?`3px solid ${COLORS.accentRed}`:m.status==="Completed"?`3px solid ${rc}`:`3px solid ${COLORS.border}` }}>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10 }}>
                <span style={{ fontSize:12,color:COLORS.textMuted }}>{m.day?.split("—")[0]?.trim()} · {m.venue}</span>
                <div style={{ display:"flex",gap:8,alignItems:"center" }}>
                  {m.status==="Completed"&&<span style={{ width:22,height:22,borderRadius:"50%",background:`${rc}20`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:800,color:rc }}>{rl}</span>}
                  <span style={{ padding:"2px 8px",borderRadius:4,fontSize:10,fontWeight:700,background:m.status==="Live"?"rgba(255,69,96,0.12)":m.status==="Completed"?"rgba(107,122,153,0.12)":"rgba(0,212,255,0.12)",color:m.status==="Live"?COLORS.accentRed:m.status==="Completed"?COLORS.textMuted:COLORS.accent,fontFamily:"'JetBrains Mono'" }}>{m.status}</span>
                </div>
              </div>
              <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between" }}>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:15,fontWeight:700,color:m.home===teamInfo.name?COLORS.accent:COLORS.text }}>{m.home}</div>
                  <div style={{ fontSize:11,color:COLORS.textMuted }}>Home</div>
                </div>
                <div style={{ textAlign:"center",padding:"8px 20px",background:COLORS.surfaceAlt,borderRadius:8,margin:"0 12px" }}>
                  {m.status==="Scheduled"
                    ? <><div style={{ fontFamily:"'Bebas Neue'",fontSize:20,color:COLORS.textMuted,letterSpacing:2 }}>VS</div><div style={{ fontSize:11,color:COLORS.textMuted }}>{m.day?.split("—")[1]?.trim()}</div></>
                    : <div style={{ fontFamily:"'Bebas Neue'",fontSize:28,color:m.status==="Live"?COLORS.accentRed:COLORS.text,letterSpacing:3 }}>{m.hs} — {m.as}</div>
                  }
                </div>
                <div style={{ flex:1,textAlign:"right" }}>
                  <div style={{ fontSize:15,fontWeight:700,color:m.away===teamInfo.name?COLORS.accent:COLORS.text }}>{m.away}</div>
                  <div style={{ fontSize:11,color:COLORS.textMuted }}>Away</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  // ══════════════════════════════════════════════════════════════════════════
  // PAGE: RANKINGS
  // ══════════════════════════════════════════════════════════════════════════
  const RankingsPage = () => {
    const allStandings = allGroups.flatMap(g => g.standings);
    const sorted = [...allStandings].sort((a,b) => b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga));
    const myRank  = sorted.findIndex(t => t.mine)+1;
    const myStats = sorted.find(t => t.mine);
    return (
      <div className="animate-in">
        <div style={{ marginBottom:20 }}>
          <h2 style={{ fontFamily:"'Bebas Neue'",fontSize:30,letterSpacing:3,color:COLORS.text }}>RANKINGS</h2>
          <p style={{ fontSize:13,color:COLORS.textMuted }}>{teamInfo.tournament} · Overall standings</p>
        </div>
        {myStats && (
          <div style={{ background:"rgba(0,212,255,0.08)",border:`1px solid rgba(0,212,255,0.2)`,borderRadius:12,padding:"16px 20px",marginBottom:20,display:"flex",justifyContent:"space-between",alignItems:"center" }}>
            <div>
              <div style={{ fontSize:11,color:COLORS.textMuted,marginBottom:4 }}>Your current position</div>
              <div style={{ fontFamily:"'Bebas Neue'",fontSize:36,color:COLORS.accent,letterSpacing:2 }}>#{myRank}</div>
              <div style={{ fontSize:13,color:COLORS.text }}>{teamInfo.name}</div>
            </div>
            <div style={{ display:"flex",gap:16 }}>
              {[["Points",myStats.pts,COLORS.accent],["Wins",myStats.w,COLORS.accentGreen],["GD",myStats.gf-myStats.ga>0?`+${myStats.gf-myStats.ga}`:myStats.gf-myStats.ga,myStats.gf>=myStats.ga?COLORS.accentGreen:COLORS.accentRed]].map(([l,v,c]) => (
                <div key={l} style={{ textAlign:"center" }}>
                  <div style={{ fontFamily:"'Bebas Neue'",fontSize:28,color:c,letterSpacing:1 }}>{v}</div>
                  <div style={{ fontSize:11,color:COLORS.textMuted }}>{l}</div>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="card" style={{ overflow:"hidden" }}>
          <div style={{ display:"grid",gridTemplateColumns:"32px 80px 1fr 32px 32px 32px 32px 32px 32px 32px 44px",padding:"0 14px",height:38,alignItems:"center",background:COLORS.surfaceAlt,borderBottom:`1px solid ${COLORS.border}` }}>
            {["#","Group","Team","P","W","D","L","GF","GA","GD","Pts"].map(h => (
              <span key={h} style={{ fontSize:10,color:COLORS.textMuted,fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",fontFamily:"'JetBrains Mono'",textAlign:h!=="Team"&&h!=="Group"?"center":"left" }}>{h}</span>
            ))}
          </div>
          {sorted.map((t,i) => {
            const gd = t.gf-t.ga;
            const grp = allGroups.find(g => g.standings.some(s => s.name===t.name));
            return (
              <div key={i} style={{ display:"grid",gridTemplateColumns:"32px 80px 1fr 32px 32px 32px 32px 32px 32px 32px 44px",padding:"0 14px",height:48,alignItems:"center",borderBottom:`1px solid ${COLORS.border}`,background:t.mine?"rgba(0,212,255,0.06)":i%2===0?"transparent":COLORS.surfaceAlt,borderLeft:t.mine?`3px solid ${COLORS.accent}`:"3px solid transparent" }}>
                <span style={{ fontFamily:"'Bebas Neue'",fontSize:18,color:i<3?COLORS.accentGold:COLORS.textDim,textAlign:"center" }}>{i+1}</span>
                <span style={{ fontSize:11,color:COLORS.textMuted,fontFamily:"'JetBrains Mono'" }}>Group {grp?.letter||"?"}</span>
                <span style={{ fontSize:13,fontWeight:t.mine?700:500,color:t.mine?COLORS.accent:COLORS.text }}>{t.name}{t.mine?" ★":""}</span>
                {[t.p,t.w,t.d,t.l,t.gf,t.ga].map((v,j) => <span key={j} style={{ fontSize:12,color:COLORS.textMuted,textAlign:"center" }}>{v}</span>)}
                <span style={{ fontSize:12,color:gd>=0?COLORS.accentGreen:COLORS.accentRed,textAlign:"center",fontWeight:600 }}>{gd>0?`+${gd}`:gd}</span>
                <span style={{ fontFamily:"'Bebas Neue'",fontSize:20,color:t.mine?COLORS.accent:COLORS.text,textAlign:"center",letterSpacing:1 }}>{t.pts}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // ── RENDER ─────────────────────────────────────────────────────────────────
  const renderPage = () => {
    switch(activePage) {
      case "overview":  return <OverviewPage/>;
      case "players":   return <PlayersPage/>;
      case "group":     return <GroupPage/>;
      case "matches":   return <MatchesPage/>;
      case "rankings":  return <RankingsPage/>;
      default:          return <OverviewPage/>;
    }
  };

  return (
    <div style={{ minHeight:"100vh",display:"flex",flexDirection:"column",background:COLORS.bg }}>
      <style>{`
        @keyframes slide-in-right {
          from { transform:translateX(100%);opacity:0; }
          to   { transform:translateX(0);opacity:1; }
        }
      `}</style>
      <div style={{ background:"#060A14",borderBottom:`1px solid ${COLORS.border}`,padding:"0 24px",height:40,display:"flex",alignItems:"center",justifyContent:"space-between" }}>
        <div style={{ display:"flex",alignItems:"center",gap:8 }}>
          <span style={{ width:8,height:8,borderRadius:"50%",background:COLORS.accentGreen,display:"inline-block",animation:"pulse-dot 2s infinite" }}/>
          <span style={{ fontSize:11,color:COLORS.textMuted,fontFamily:"'JetBrains Mono'" }}>Team Manager Portal</span>
        </div>
        <div style={{ display:"flex",alignItems:"center",gap:16 }}>
          <span style={{ fontSize:12,color:COLORS.textMuted,fontFamily:"'JetBrains Mono'" }}>✉ {user?.email}</span>
          <button onClick={onLogout} style={{ background:"none",border:"none",color:COLORS.textMuted,cursor:"pointer",display:"flex",alignItems:"center",gap:5,fontSize:12,fontFamily:"'DM Sans'" }}>
            <Icon name="logout" size={13} color={COLORS.textMuted}/> Sign Out
          </button>
        </div>
      </div>
      <nav style={{ background:COLORS.surface,borderBottom:`1px solid ${COLORS.border}`,padding:"0 24px",height:58,display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0 }}>
        <div style={{ display:"flex",alignItems:"center",gap:10 }}>
          <div style={{ width:30,height:30,background:`linear-gradient(135deg,${COLORS.accent},#0066FF)`,borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center" }}>
            <span style={{ color:"#fff",fontFamily:"'Bebas Neue'",fontSize:15 }}>P</span>
          </div>
          <span style={{ fontFamily:"'Bebas Neue'",fontSize:20,letterSpacing:3,color:COLORS.text }}>PROGAME</span>
          <span style={{ padding:"2px 8px",borderRadius:4,background:"rgba(255,184,0,0.12)",color:COLORS.accentGold,fontSize:10,fontWeight:700,fontFamily:"'JetBrains Mono'",letterSpacing:"0.06em",marginLeft:6 }}>TEAM MANAGER</span>
        </div>
        <div style={{ display:"flex",alignItems:"center",gap:10,padding:"6px 14px",background:COLORS.surfaceAlt,borderRadius:10,border:`1px solid ${COLORS.border}` }}>
          <div style={{ width:28,height:28,borderRadius:7,background:"rgba(255,184,0,0.15)",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Bebas Neue'",fontSize:16,color:COLORS.accentGold }}>
            {(user?.name||"T")[0]}
          </div>
          <div>
            <div style={{ fontSize:13,fontWeight:700 }}>{user?.name||"Team Manager"}</div>
            <div style={{ fontSize:11,color:COLORS.accentGold }}>{teamInfo.name}</div>
          </div>
        </div>
      </nav>
      <div style={{ display:"flex",flex:1,overflow:"hidden" }}>
        <aside style={{ width:180,background:COLORS.surface,borderRight:`1px solid ${COLORS.border}`,padding:"16px 10px",display:"flex",flexDirection:"column",gap:2,flexShrink:0 }}>
          {sideLinks.map(({ id,label,icon }) => (
            <div key={id} className={`sidebar-link ${activePage===id?"active":""}`}
              onClick={() => { setActivePage(id); if(id!=="overview") setShowRegForm(false); }}>
              <Icon name={icon} size={15} color={activePage===id?COLORS.accent:COLORS.textMuted}/>
              <span style={{ fontSize:13 }}>{label}</span>
            </div>
          ))}
          <div style={{ marginTop:"auto",paddingTop:16,borderTop:`1px solid ${COLORS.border}` }}>
            <div style={{ padding:"8px 10px",fontSize:10,color:COLORS.textDim,fontFamily:"'JetBrains Mono'" }}>
              <div>PROGAME v3.0</div>
              <div style={{ marginTop:2 }}>{teamInfo.name}</div>
            </div>
          </div>
        </aside>
        <main style={{ flex:1,padding:"24px 28px",overflowY:"auto" }}>
          {renderPage()}
        </main>
      </div>
    </div>
  );
};


// ─── ROOT APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState("landing");
  const [user, setUser] = useState(null);

  const handleLogin = (userData) => {
    setUser(userData);
    if (userData.role === "team_manager") {
      setView("team_manager");
    } else {
      setView("dashboard");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("gd_token");
    localStorage.removeItem("gd_user");
    setUser(null);
    setView("landing");
  };

  return (
    <>
      <style>{globalStyles}</style>
      {view === "landing"      && <LandingPage onLogin={() => setView("login")} />}
      {view === "login"        && <LoginPage onLogin={handleLogin} onBack={() => setView("landing")} />}
      {view === "dashboard"    && <Dashboard onLogout={handleLogout} user={user} />}
      {view === "team_manager" && <TeamManagerDashboard onLogout={handleLogout} user={user} />}
    </>
  );
}






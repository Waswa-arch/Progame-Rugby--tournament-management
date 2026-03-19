// ─── LOGIN PAGE ─────────────────────────────────────────────────────────────
const LoginPage = ({ onLogin, onBack }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("admin");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) return;
    onLogin({ name: email.split("@")[0] || "User", email, role });
  };

  return (
    <div style={{ minHeight:"100vh", display:"flex", justifyContent:"center", alignItems:"center", background:COLORS.bg, padding:24 }}>
      <div style={{ width:"100%", maxWidth:440, padding:28, borderRadius:16, background:COLORS.surface, border:`1px solid ${COLORS.border}`, boxShadow:"0 16px 38px rgba(0,0,0,0.4)" }}>
        <h2 style={{ fontFamily:"'Bebas Neue'", fontSize:32, letterSpacing:2, marginBottom:10, color:COLORS.text }}>Sign In</h2>
        <p style={{ marginBottom:24, color:COLORS.textMuted }}>Enter your credentials to continue.</p>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom:14 }}>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Email" required
              style={{ width:"100%", padding:12, background:COLORS.surfaceAlt, border:`1px solid ${COLORS.border}`, borderRadius:8, color:COLORS.text, fontSize:13 }} />
          </div>
          <div style={{ marginBottom:14 }}>
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Password" required
              style={{ width:"100%", padding:12, background:COLORS.surfaceAlt, border:`1px solid ${COLORS.border}`, borderRadius:8, color:COLORS.text, fontSize:13 }} />
          </div>
          <div style={{ marginBottom:18 }}>
            <select value={role} onChange={(e) => setRole(e.target.value)} style={{ width:"100%", padding:12, background:COLORS.surfaceAlt, border:`1px solid ${COLORS.border}`, borderRadius:8, color:COLORS.text, fontSize:13 }}>
              <option value="admin">Admin</option>
              <option value="team_manager">Team Manager</option>
              <option value="super_admin">Super Admin</option>
            </select>
          </div>
          <button type="submit" className="btn-primary" style={{ width:"100%" }}>Sign In</button>
        </form>
        <button onClick={onBack} className="btn-ghost" style={{ width:"100%", marginTop:10 }}>Back</button>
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
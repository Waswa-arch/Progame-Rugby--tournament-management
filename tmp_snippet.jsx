
// ─── TEAM MANAGER DASHBOARD ───────────────────────────────────────────────────
const TeamManagerDashboard = ({ onLogout, user }) => {
  const [activePage, setActivePage] = useState("overview");
  const [slidePanel, setSlidePanel] = useState(null);
  const [editingPlayer, setEditingPlayer] = useState(null);

  const sideLinks = [
    { id: "overview", label: "Overview",  icon: "dashboard" },
    { id: "players",  label: "Players",   icon: "users"     },
    { id: "group",    label: "My Group",  icon: "trophy"    },
    { id: "matches",  label: "Matches",   icon: "match"     },
    { id: "rankings", label: "Rankings",  icon: "chart"     },
  ];

  const teamInfo = {
    name: user?.team_name || "My Team",
    tournament: "Nairobi Premier League 2025",
    sport: "Football",
    status: "Registered",
    group: "Group A",
    registered_at: "2025-05-15",
  };

  const mockPlayers = [
    { id:1,  name:"Player 1",  jersey:1,  position:"GK"  },
    { id:2,  name:"Player 2",  jersey:2,  position:"CB"  },
    { id:3,  name:"Player 3",  jersey:3,  position:"CB"  },
    { id:4,  name:"Player 4",  jersey:4,  position:"LB"  },
    { id:5,  name:"Player 5",  jersey:5,  position:"RB"  },
    { id:6,  name:"Player 6",  jersey:6,  position:"CM"  },
    { id:7,  name:"Player 7",  jersey:7,  position:"CM"  },
    { id:8,  name:"Player 8",  jersey:8,  position:"CAM" },
    { id:9,  name:"Player 9",  jersey:9,  position:"LW"  },
    { id:10, name:"Player 10", jersey:10, position:"RW"  },
    { id:11, name:"Player 11", jersey:11, position:"ST"  },
  ];

  const allGroups = [
    {
      letter: "A", isMine: true,
      teams: ["Nairobi FC", "Team Alpha", "Team Beta", "Team C"],
      standings: [
        { name:"Nairobi FC",  p:3,w:2,d:1,l:0,gf:6,ga:2,pts:7,mine:true  },
        { name:"Team Alpha",  p:3,w:2,d:0,l:1,gf:5,ga:3,pts:6,mine:false },
        { name:"Team Beta",   p:3,w:1,d:1,l:1,gf:4,ga:4,pts:4,mine:false },
        { name:"Team C",      p:3,w:0,d:0,l:3,gf:1,ga:7,pts:0,mine:false },
      ],
      fixtures: [
        { day:"Matchday 1 — Jun 8",  home:"Nairobi FC",  away:"Team Alpha", hs:2,as:1,status:"Completed",venue:"Nairobi Stad.",  mine:true  },
        { day:"Matchday 1 — Jun 8",  home:"Team Beta",   away:"Team C",     hs:2,as:0,status:"Completed",venue:"Kasarani",        mine:false },
        { day:"Matchday 2 — Jun 15", home:"Team Beta",   away:"Nairobi FC", hs:1,as:2,status:"Completed",venue:"Kasarani",        mine:true  },
        { day:"Matchday 2 — Jun 15", home:"Team Alpha",  away:"Team C",     hs:1,as:1,status:"Completed",venue:"Nairobi Stad.",  mine:false },
        { day:"Matchday 3 — Jun 22", home:"Nairobi FC",  away:"Team C",     hs:2,as:0,status:"Completed",venue:"Nairobi Stad.",  mine:true  },
        { day:"Matchday 3 — Jun 22", home:"Team Alpha",  away:"Team Beta",  hs:0,as:0,status:"Scheduled", venue:"Kasarani",       mine:false },
        { day:"Matchday 4 — Jun 29", home:"Team Alpha",  away:"Nairobi FC", hs:0,as:0,status:"Scheduled", venue:"Kasarani",       mine:true  },
        { day:"Matchday 4 — Jun 29", home:"Team Beta",   away:"Team C",     hs:0,as:0,status:"Scheduled", venue:"Nairobi Stad.",  mine:false },
      ],
    },
    {
      letter: "B", isMine: false,
      teams: ["Team D","Team E","Team F","Team G"],
      standings: [
        { name:"Team D",p:3,w:2,d:1,l:0,gf:7,ga:2,pts:7,mine:false },
        { name:"Team F",p:3,w:1,d:1,l:1,gf:4,ga:4,pts:4,mine:false },
        { name:"Team E",p:3,w:1,d:0,l:2,gf:3,ga:5,pts:3,mine:false },
        { name:"Team G",p:3,w:0,d:0,l:3,gf:2,ga:5,pts:0,mine:false },
      ],
    },
    {
      letter: "C", isMine: false,
      teams: ["Team H","Team I","Team J","Team K"],
      standings: [
        { name:"Team H",p:3,w:3,d:0,l:0,gf:8,ga:1,pts:9,mine:false },
        { name:"Team J",p:3,w:1,d:1,l:1,gf:3,ga:4,pts:4,mine:false },
        { name:"Team I",p:3,w:1,d:0,l:2,gf:2,ga:4,pts:3,mine:false },
        { name:"Team K",p:3,w:0,d:1,l:2,gf:1,ga:5,pts:1,mine:false },
      ],
    },
  ];

  const myGroup = allGroups.find(g => g.isMine);
  const myFixtures = myGroup?.fixtures?.filter(f => f.mine) || [];
  const nextMatch = myFixtures.find(f => f.status === "Scheduled");

  // ── HELPERS ────────────────────────────────────────────────────────────
  const TMStatusBadge = ({ status }) => {
    const map = {
      "Registered":  { bg:"rgba(0,230,118,0.12)",  color:"#00E676" },
      "Completed":   { bg:"rgba(107,122,153,0.12)", color:"#6B7A99" },
      "Scheduled":   { bg:"rgba(0,212,255,0.12)",   color:"#00D4FF" },
      "Live":        { bg:"rgba(255,69,96,0.15)",   color:"#FF4560" },
    };
    const s = map[status] || { bg:"rgba(107,122,153,0.12)", color:"#6B7A99" };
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
          onFocus={e=>e.target.style.borderColor=COLORS.accent}
          onBlur={e=>e.target.style.borderColor=COLORS.border}
        />
      )}
    </div>
  );

  const SlidePanel = ({ title, onClose, children }) => (
    <>
      <div onClick={onClose} style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",zIndex:200,backdropFilter:"blur(2px)" }} />
      <div style={{ position:"fixed",top:0,right:0,bottom:0,width:"40%",minWidth:380,background:COLORS.surface,borderLeft:`1px solid ${COLORS.border}`,zIndex:201,display:"flex",flexDirection:"column",animation:"slide-in-right 0.3s ease forwards",overflowY:"auto" }}>
        <div style={{ padding:"20px 24px",borderBottom:`1px solid ${COLORS.border}`,display:"flex",justifyContent:"space-between",alignItems:"center",flexShrink:0 }}>
          <h3 style={{ fontFamily:"'Bebas Neue'",fontSize:20,letterSpacing:2,color:COLORS.text }}>{title}</h3>
          <button onClick={onClose} style={{ background:"none",border:"none",cursor:"pointer" }}><Icon name="close" size={20} color={COLORS.textMuted}/></button>
        </div>
        <div style={{ padding:24,flex:1 }}>{children}</div>
      </div>
    </>
  );

  const StandingsTable = ({ standings }) => (
    <div style={{ overflow:"hidden" }}>
      <div style={{ display:"grid",gridTemplateColumns:"20px 1fr 32px 32px 32px 32px 32px 32px 40px",padding:"7px 12px",background:COLORS.surfaceAlt,borderBottom:`1px solid ${COLORS.border}` }}>
        {["#","Team","P","W","D","L","GF","GA","Pts"].map(h=>(
          <span key={h} style={{ fontSize:10,color:COLORS.textMuted,fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",fontFamily:"'JetBrains Mono'",textAlign:h!=="Team"?"center":"left" }}>{h}</span>
        ))}
      </div>
      {standings.map((t,i)=>(
        <div key={i} style={{ display:"grid",gridTemplateColumns:"20px 1fr 32px 32px 32px 32px 32px 32px 40px",padding:"8px 12px",borderBottom:`1px solid ${COLORS.border}`,background:t.mine?"rgba(0,212,255,0.06)":i%2===0?"transparent":COLORS.surfaceAlt,borderLeft:t.mine?`3px solid ${COLORS.accent}`:"3px solid transparent" }}>
          <span style={{ fontSize:12,color:COLORS.textDim }}>{i+1}</span>
          <span style={{ fontSize:13,fontWeight:t.mine?700:500,color:t.mine?COLORS.accent:COLORS.text }}>{t.name}{t.mine?" ★":""}</span>
          {[t.p,t.w,t.d,t.l,t.gf,t.ga].map((v,j)=>(
            <span key={j} style={{ fontSize:12,color:COLORS.textMuted,textAlign:"center" }}>{v}</span>
          ))}
          <span style={{ fontFamily:"'Bebas Neue'",fontSize:18,color:t.mine?COLORS.accent:COLORS.text,textAlign:"center",letterSpacing:1 }}>{t.pts}</span>
        </div>
      ))}
    </div>
  );

  // ── OVERVIEW ───────────────────────────────────────────────────────────
  const OverviewPage = () => (
    <div className="animate-in">
      <div style={{ marginBottom:20 }}>
        <h2 style={{ fontFamily:"'Bebas Neue'",fontSize:30,letterSpacing:3,color:COLORS.text }}>OVERVIEW</h2>
        <p style={{ fontSize:13,color:COLORS.textMuted }}>Welcome, {user?.name || "Team Manager"}</p>
      </div>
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
            { label:"Tournament", value:teamInfo.tournament, color:COLORS.accent, small:true },
            { label:"Group",      value:teamInfo.group,      color:COLORS.accentGold },
            { label:"Players",    value:`${mockPlayers.length}`, color:"#A78BFA" },
          ].map((item,i)=>(
            <div key={i} style={{ background:COLORS.surfaceAlt,borderRadius:8,padding:"12px 14px",border:`1px solid ${COLORS.border}` }}>
              <div style={{ fontSize:11,color:COLORS.textMuted,marginBottom:4 }}>{item.label}</div>
              <div style={{ fontSize:item.small?12:16,fontWeight:700,color:item.color }}>{item.value}</div>
            </div>
          ))}
        </div>
      </div>
      {nextMatch && (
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
      <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
        {[
          { label:"View and manage players",          icon:"users",    page:"players",  color:COLORS.accent    },
          { label:"View group fixtures and standings", icon:"trophy",   page:"group",    color:COLORS.accentGold},
          { label:"View match scores",                icon:"match",    page:"matches",  color:COLORS.accentRed },
          { label:"View rankings",                    icon:"chart",    page:"rankings", color:"#A78BFA"        },
        ].map((a,i)=>(
          <button key={i} onClick={()=>setActivePage(a.page)} style={{ display:"flex",alignItems:"center",gap:12,padding:"12px 14px",borderRadius:8,border:`1px solid ${COLORS.border}`,background:"transparent",color:COLORS.text,cursor:"pointer",fontFamily:"'DM Sans'",fontSize:13,fontWeight:500,textAlign:"left",transition:"all 0.15s" }}
            onMouseEnter={e=>{e.currentTarget.style.borderColor=a.color;e.currentTarget.style.background=`${a.color}10`;}}
            onMouseLeave={e=>{e.currentTarget.style.borderColor=COLORS.border;e.currentTarget.style.background="transparent";}}>
            <div style={{ width:30,height:30,borderRadius:7,background:`${a.color}18`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
              <Icon name={a.icon} size={14} color={a.color}/>
            </div>
            {a.label}
          </button>
        ))}
      </div>
    </div>
  );

  // ── PLAYERS ────────────────────────────────────────────────────────────
  const PlayersPage = () => (
    <div className="animate-in">
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20 }}>
        <div>
          <h2 style={{ fontFamily:"'Bebas Neue'",fontSize:30,letterSpacing:3,color:COLORS.text }}>PLAYERS</h2>
          <p style={{ fontSize:13,color:COLORS.textMuted }}>{teamInfo.name} · {mockPlayers.length} players</p>
        </div>
        <button className="btn-primary" onClick={()=>{setEditingPlayer(null);setSlidePanel("add-player");}} style={{ display:"flex",alignItems:"center",gap:8,padding:"10px 18px" }}>
          <Icon name="plus" size={14} color={COLORS.bg}/> Add Player
        </button>
      </div>
      <div className="card" style={{ overflow:"hidden" }}>
        <div style={{ display:"grid",gridTemplateColumns:"36px 1fr 80px 60px 60px",padding:"0 16px",height:40,alignItems:"center",background:COLORS.surfaceAlt,borderBottom:`1px solid ${COLORS.border}` }}>
          {["#","Name","Position","Jersey","Action"].map(h=>(
            <span key={h} style={{ fontSize:11,color:COLORS.textMuted,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",fontFamily:"'JetBrains Mono'" }}>{h}</span>
          ))}
        </div>
        {mockPlayers.map((p,i)=>(
          <div key={p.id} style={{ display:"grid",gridTemplateColumns:"36px 1fr 80px 60px 60px",alignItems:"center",padding:"0 16px",height:50,borderBottom:`1px solid ${COLORS.border}`,background:i%2===0?"transparent":COLORS.surfaceAlt }}>
            <span style={{ fontSize:12,color:COLORS.textDim,fontFamily:"'JetBrains Mono'" }}>{i+1}</span>
            <span style={{ fontSize:13,fontWeight:600,color:COLORS.text }}>{p.name}</span>
            <span style={{ fontSize:12,color:COLORS.textMuted }}>{p.position}</span>
            <div style={{ width:28,height:28,borderRadius:"50%",background:"rgba(0,212,255,0.12)",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'JetBrains Mono'",fontSize:12,fontWeight:700,color:COLORS.accent }}>{p.jersey}</div>
            <button onClick={()=>{setEditingPlayer(p);setSlidePanel("edit-player");}} style={{ padding:"3px 10px",borderRadius:5,border:`1px solid ${COLORS.border}`,background:"transparent",color:COLORS.textMuted,fontSize:11,cursor:"pointer",fontFamily:"'DM Sans'" }}>Edit</button>
          </div>
        ))}
      </div>
      {(slidePanel==="add-player"||slidePanel==="edit-player") && (
        <SlidePanel title={slidePanel==="add-player"?"ADD PLAYER":"EDIT PLAYER"} onClose={()=>setSlidePanel(null)}>
          <Field label="Full Name" placeholder="Player full name" value={editingPlayer?.name}/>
          <Field label="Jersey Number" type="number" placeholder="e.g. 9" value={editingPlayer?.jersey}/>
          <Field label="Position" options={["GK","CB","LB","RB","CM","CAM","CDM","LW","RW","ST","LM","RM"]} value={editingPlayer?.position}/>
          <Field label="Date of Birth" type="date" value={editingPlayer?.dob}/>
          <Field label="ID / Passport Number" placeholder="National ID or Passport" value={editingPlayer?.id_number}/>
          <div style={{ marginBottom:16 }}>
            <label style={{ display:"block",fontSize:11,color:COLORS.textMuted,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",fontFamily:"'JetBrains Mono'",marginBottom:8 }}>Player Photo</label>
            <div style={{ display:"flex",gap:10 }}>
              <label style={{ flex:1,padding:"10px 0",borderRadius:8,border:`1px dashed ${COLORS.border}`,background:COLORS.surfaceAlt,color:COLORS.textMuted,fontSize:12,cursor:"pointer",textAlign:"center",fontFamily:"'DM Sans'" }}>
                📁 Upload File<input type="file" accept="image/*" style={{ display:"none" }}/>
              </label>
              <label style={{ flex:1,padding:"10px 0",borderRadius:8,border:`1px dashed ${COLORS.border}`,background:COLORS.surfaceAlt,color:COLORS.textMuted,fontSize:12,cursor:"pointer",textAlign:"center",fontFamily:"'DM Sans'" }}>
                📷 Use Camera<input type="file" accept="image/*" capture="environment" style={{ display:"none" }}/>
              </label>
            </div>
          </div>
          <div style={{ padding:"10px 14px",background:"rgba(255,184,0,0.08)",border:`1px solid rgba(255,184,0,0.25)`,borderRadius:8,marginBottom:20,fontSize:12,color:COLORS.accentGold }}>
            ⚠️ Player ID number and date of birth are verified by the Admin. Ensure all information is accurate.
          </div>
          <div style={{ display:"flex",gap:10 }}>
            <button className="btn-primary" style={{ flex:1 }}>{slidePanel==="add-player"?"Add Player":"Save Changes"}</button>
            <button className="btn-ghost" onClick={()=>setSlidePanel(null)} style={{ flex:1 }}>Cancel</button>
          </div>
        </SlidePanel>
      )}
    </div>
  );

  // ── GROUP ──────────────────────────────────────────────────────────────
  const GroupPage = () => (
    <div className="animate-in">
      <div style={{ marginBottom:20 }}>
        <h2 style={{ fontFamily:"'Bebas Neue'",fontSize:30,letterSpacing:3,color:COLORS.text }}>MY GROUP</h2>
        <p style={{ fontSize:13,color:COLORS.textMuted }}>{teamInfo.tournament} · All groups</p>
      </div>

      {allGroups.map((g,gi)=>(
        <div key={gi}>
          {gi===0 && <div style={{ fontSize:11,fontWeight:700,color:COLORS.accent,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:8,fontFamily:"'JetBrains Mono'" }}>Your group</div>}
          {gi===1 && <div style={{ fontSize:11,fontWeight:700,color:COLORS.textMuted,textTransform:"uppercase",letterSpacing:"0.06em",margin:"20px 0 8px",fontFamily:"'JetBrains Mono'" }}>Other groups</div>}

          <div style={{ background:COLORS.surface,border:g.isMine?`2px solid ${COLORS.accent}`:`1px solid ${COLORS.border}`,borderRadius:12,overflow:"hidden",marginBottom:16 }}>
            {/* Group header */}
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
              {g.teams.map((t,ti)=>{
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

            {/* Standings */}
            <StandingsTable standings={g.standings}/>

            {/* Fixtures (only for my group) */}
            {g.isMine && g.fixtures && (
              <div style={{ padding:"14px 16px",borderTop:`1px solid ${COLORS.border}` }}>
                <div style={{ fontSize:12,fontWeight:700,color:COLORS.textMuted,marginBottom:12,textTransform:"uppercase",letterSpacing:"0.06em",fontFamily:"'JetBrains Mono'" }}>Group A fixtures</div>
                {(() => {
                  const days = [...new Set(g.fixtures.map(f=>f.day))];
                  return days.map(day=>(
                    <div key={day}>
                      <div style={{ fontSize:11,color:COLORS.textMuted,fontWeight:700,padding:"8px 0 6px",borderBottom:`1px solid ${COLORS.border}`,marginBottom:8 }}>{day}</div>
                      {g.fixtures.filter(f=>f.day===day).map((f,fi)=>(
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

  // ── MATCHES ────────────────────────────────────────────────────────────
  const MatchesPage = () => (
    <div className="animate-in">
      <div style={{ marginBottom:20 }}>
        <h2 style={{ fontFamily:"'Bebas Neue'",fontSize:30,letterSpacing:3,color:COLORS.text }}>MATCHES</h2>
        <p style={{ fontSize:13,color:COLORS.textMuted }}>{teamInfo.name} · all fixtures and scores</p>
      </div>
      <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
        {myFixtures.map((m,i)=>{
          const iHome = m.home===teamInfo.name;
          const ms = iHome?m.hs:m.as, os = iHome?m.as:m.hs;
          const won = m.status==="Completed"&&ms>os;
          const lost= m.status==="Completed"&&ms<os;
          const drawn=m.status==="Completed"&&ms===os;
          const rc = won?COLORS.accentGreen:lost?COLORS.accentRed:drawn?COLORS.accentGold:COLORS.accent;
          const rl = won?"W":lost?"L":drawn?"D":"";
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

  // ── RANKINGS ───────────────────────────────────────────────────────────
  const RankingsPage = () => {
    const allStandings = allGroups.flatMap(g=>g.standings);
    const sorted = [...allStandings].sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga));
    const myRank = sorted.findIndex(t=>t.mine)+1;
    const myStats = sorted.find(t=>t.mine);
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
              {[["Points",myStats.pts,COLORS.accent],["Wins",myStats.w,COLORS.accentGreen],["GD",myStats.gf-myStats.ga>0?`+${myStats.gf-myStats.ga}`:myStats.gf-myStats.ga,myStats.gf>=myStats.ga?COLORS.accentGreen:COLORS.accentRed]].map(([l,v,c])=>(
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
            {["#","Group","Team","P","W","D","L","GF","GA","GD","Pts"].map(h=>(
              <span key={h} style={{ fontSize:10,color:COLORS.textMuted,fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",fontFamily:"'JetBrains Mono'",textAlign:h!=="Team"&&h!=="Group"?"center":"left" }}>{h}</span>
            ))}
          </div>
          {sorted.map((t,i)=>{
            const gd = t.gf-t.ga;
            const grp = allGroups.find(g=>g.standings.some(s=>s.name===t.name));
            return (
              <div key={i} style={{ display:"grid",gridTemplateColumns:"32px 80px 1fr 32px 32px 32px 32px 32px 32px 32px 44px",padding:"0 14px",height:48,alignItems:"center",borderBottom:`1px solid ${COLORS.border}`,background:t.mine?"rgba(0,212,255,0.06)":i%2===0?"transparent":COLORS.surfaceAlt,borderLeft:t.mine?`3px solid ${COLORS.accent}`:"3px solid transparent" }}>
                <span style={{ fontFamily:"'Bebas Neue'",fontSize:18,color:i<3?COLORS.accentGold:COLORS.textDim,textAlign:"center" }}>{i+1}</span>
                <span style={{ fontSize:11,color:COLORS.textMuted,fontFamily:"'JetBrains Mono'" }}>Group {grp?.letter||"?"}</span>
                <span style={{ fontSize:13,fontWeight:t.mine?700:500,color:t.mine?COLORS.accent:COLORS.text }}>{t.name}{t.mine?" ★":""}</span>
                {[t.p,t.w,t.d,t.l,t.gf,t.ga].map((v,j)=>(
                  <span key={j} style={{ fontSize:12,color:COLORS.textMuted,textAlign:"center" }}>{v}</span>
                ))}
                <span style={{ fontSize:12,color:gd>=0?COLORS.accentGreen:COLORS.accentRed,textAlign:"center",fontWeight:600 }}>{gd>0?`+${gd}`:gd}</span>
                <span style={{ fontFamily:"'Bebas Neue'",fontSize:20,color:t.mine?COLORS.accent:COLORS.text,textAlign:"center",letterSpacing:1 }}>{t.pts}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderPage = () => {
    switch(activePage){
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
          {sideLinks.map(({id,label,icon})=>(
            <div key={id} className={`sidebar-link ${activePage===id?"active":""}`} onClick={()=>setActivePage(id)}>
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
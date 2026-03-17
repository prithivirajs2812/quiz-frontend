import React from "react";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();
  const user = localStorage.getItem("user");
  const role = localStorage.getItem("role");

  const logout = () => { localStorage.clear(); navigate("/"); };
  if (!user) { navigate("/"); return null; }

  const initials = user.split(" ").map(n => n[0]).join("").toUpperCase().slice(0,2);

  const cards = [
    { icon:"🎯", label:"Start Quiz", desc:"Test your knowledge", action:()=>navigate("/quiz"), style:"accent" },
    { icon:"🏆", label:"Leaderboard", desc:"See top scores", action:()=>navigate("/leaderboard"), style:"outline" },
    ...(role === "ADMIN" ? [{ icon:"🛠️", label:"Admin Panel", desc:"Manage questions", action:()=>navigate("/admin"), style:"warning" }] : []),
  ];

  return (
    <div style={{ minHeight:"100vh", padding:"40px 24px" }}>
      <div style={{ maxWidth:"520px", margin:"0 auto" }}>

        {/* Header */}
        <div className="fade-up" style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"40px" }}>
          <div style={{ display:"flex", alignItems:"center", gap:"16px" }}>
            <div style={{
              width:"52px", height:"52px", borderRadius:"14px",
              background:"linear-gradient(135deg, #7c5cfc, #00d4ff)",
              display:"flex", alignItems:"center", justifyContent:"center",
              fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.1rem"
            }}>{initials}</div>
            <div>
              <p style={{ color:"var(--text-muted)", fontSize:"0.8rem", textTransform:"uppercase", letterSpacing:"0.08em" }}>Welcome back</p>
              <h2 style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:"1.3rem", marginTop:"2px" }}>{user}</h2>
            </div>
          </div>
          {role === "ADMIN" && (
            <span style={{
              background:"rgba(255,184,0,0.12)", color:"var(--warning)",
              border:"1px solid rgba(255,184,0,0.25)", borderRadius:"8px",
              padding:"4px 12px", fontSize:"0.75rem", fontWeight:600,
              fontFamily:"'Syne',sans-serif", letterSpacing:"0.05em"
            }}>ADMIN</span>
          )}
        </div>

        {/* Hero */}
        <div className="glass fade-up fade-up-delay-1" style={{
          padding:"32px", marginBottom:"24px", textAlign:"center",
          background:"linear-gradient(135deg, rgba(124,92,252,0.12), rgba(0,212,255,0.08))",
          border:"1px solid rgba(124,92,252,0.2)"
        }}>
          <div style={{ fontSize:"3rem", marginBottom:"12px" }}>⚡</div>
          <h3 style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:"1.5rem", marginBottom:"8px" }}>
            Online Quiz System
          </h3>
          <p style={{ color:"var(--text-muted)", fontSize:"0.9rem" }}>
            Challenge yourself and compete with others
          </p>
        </div>

        {/* Action Cards */}
        <div style={{ display:"flex", flexDirection:"column", gap:"12px" }}>
          {cards.map((card, i) => (
            <button
              key={i}
              onClick={card.action}
              className="fade-up"
              style={{
                animationDelay:`${0.2 + i * 0.08}s`, opacity:0, animationFillMode:"forwards",
                display:"flex", alignItems:"center", gap:"16px",
                background: card.style === "accent"
                  ? "linear-gradient(135deg, rgba(124,92,252,0.2), rgba(0,212,255,0.15))"
                  : card.style === "warning"
                  ? "rgba(255,184,0,0.08)"
                  : "var(--card)",
                border: card.style === "accent"
                  ? "1px solid rgba(124,92,252,0.3)"
                  : card.style === "warning"
                  ? "1px solid rgba(255,184,0,0.2)"
                  : "1px solid var(--card-border)",
                borderRadius:"16px", padding:"20px 24px",
                cursor:"pointer", transition:"all 0.2s", textAlign:"left", width:"100%"
              }}
              onMouseEnter={e => e.currentTarget.style.transform = "translateX(4px)"}
              onMouseLeave={e => e.currentTarget.style.transform = "translateX(0)"}
            >
              <span style={{ fontSize:"1.8rem" }}>{card.icon}</span>
              <div>
                <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:"1rem", color:"var(--text)" }}>{card.label}</div>
                <div style={{ color:"var(--text-muted)", fontSize:"0.85rem", marginTop:"2px" }}>{card.desc}</div>
              </div>
              <span style={{ marginLeft:"auto", color:"var(--text-muted)", fontSize:"1.2rem" }}>›</span>
            </button>
          ))}

          {/* Logout */}
          <button
            onClick={logout}
            className="fade-up"
            style={{
              animationDelay:`${0.2 + cards.length * 0.08}s`, opacity:0, animationFillMode:"forwards",
              background:"rgba(255,78,106,0.06)", border:"1px solid rgba(255,78,106,0.15)",
              borderRadius:"16px", padding:"16px 24px", cursor:"pointer",
              color:"var(--danger)", fontFamily:"'Syne',sans-serif", fontWeight:600,
              fontSize:"0.9rem", transition:"all 0.2s", width:"100%"
            }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(255,78,106,0.12)"}
            onMouseLeave={e => e.currentTarget.style.background = "rgba(255,78,106,0.06)"}
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
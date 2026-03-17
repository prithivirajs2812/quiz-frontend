import React, { useEffect, useState } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";

function Leaderboard() {
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("leaderboard");
  const email = localStorage.getItem("email");
  const user = localStorage.getItem("user");

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [lbRes, histRes] = await Promise.all([
        API.get("/scores/leaderboard"),
        API.get(`/scores/history?email=${encodeURIComponent(email)}`),
      ]);
      setLeaderboard(lbRes.data);
      setHistory(histRes.data);
    } catch (err) { alert("Failed to load scores"); }
    setLoading(false);
  };

  const formatDate = (d) => new Date(d).toLocaleString();
  const medal = (i) => ["🥇","🥈","🥉"][i] ?? `#${i+1}`;

  return (
    <div style={{ minHeight:"100vh", padding:"40px 24px", maxWidth:"720px", margin:"0 auto" }}>

      {/* Header */}
      <div className="fade-up" style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"32px" }}>
        <div>
          <h2 style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.8rem" }}>🏆 Scores</h2>
          <p style={{ color:"var(--text-muted)", fontSize:"0.875rem", marginTop:"4px" }}>Global rankings & your history</p>
        </div>
        <button
          onClick={() => navigate("/dashboard")}
          style={{
            background:"var(--card)", border:"1px solid var(--card-border)",
            borderRadius:"10px", padding:"10px 18px", cursor:"pointer",
            color:"var(--text-muted)", fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:"0.85rem"
          }}
        >← Back</button>
      </div>

      {/* Tabs */}
      <div className="fade-up fade-up-delay-1" style={{
        display:"flex", gap:"4px", background:"rgba(255,255,255,0.04)",
        borderRadius:"12px", padding:"4px", marginBottom:"28px", border:"1px solid var(--card-border)"
      }}>
        {[["leaderboard","🏆 Leaderboard"],["history","📋 My History"]].map(([key,label]) => (
          <button key={key} onClick={() => setTab(key)} style={{
            flex:1, padding:"10px", borderRadius:"9px", border:"none", cursor:"pointer",
            background: tab===key ? "rgba(0,212,255,0.15)" : "transparent",
            color: tab===key ? "var(--accent)" : "var(--text-muted)",
            fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:"0.9rem",
            border: tab===key ? "1px solid rgba(0,212,255,0.25)" : "1px solid transparent",
            transition:"all 0.2s"
          }}>{label}</button>
        ))}
      </div>

      {loading && <p style={{ textAlign:"center", color:"var(--text-muted)" }}>Loading...</p>}

      {/* Leaderboard */}
      {!loading && tab === "leaderboard" && (
        <div className="fade-up fade-up-delay-2">
          {leaderboard.length === 0 && (
            <div style={{ textAlign:"center", padding:"60px 0" }}>
              <div style={{ fontSize:"3rem", marginBottom:"12px" }}>📭</div>
              <p style={{ color:"var(--text-muted)" }}>No scores yet. Be the first!</p>
            </div>
          )}
          {leaderboard.map((s, i) => (
            <div key={s.id} style={{
              display:"flex", alignItems:"center", gap:"16px",
              background: s.email===email ? "rgba(0,212,255,0.06)" : "var(--card)",
              border: s.email===email ? "1px solid rgba(0,212,255,0.2)" : "1px solid var(--card-border)",
              borderRadius:"14px", padding:"16px 20px", marginBottom:"10px", transition:"all 0.2s"
            }}>
              <span style={{ fontSize:"1.4rem", minWidth:"36px", textAlign:"center" }}>{medal(i)}</span>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ display:"flex", alignItems:"center", gap:"8px" }}>
                  <span style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:"0.95rem" }}>{s.username}</span>
                  {s.email===email && <span style={{
                    background:"rgba(0,212,255,0.15)", color:"var(--accent)",
                    border:"1px solid rgba(0,212,255,0.25)", borderRadius:"6px",
                    padding:"1px 8px", fontSize:"0.7rem", fontWeight:600
                  }}>YOU</span>}
                </div>
                <div style={{ marginTop:"6px", height:"4px", background:"rgba(255,255,255,0.06)", borderRadius:"2px" }}>
                  <div style={{
                    height:"100%", width:`${(s.score/s.total)*100}%`, borderRadius:"2px",
                    background: (s.score/s.total)>=0.7 ? "var(--success)" : "var(--warning)"
                  }} />
                </div>
              </div>
              <div style={{ textAlign:"right", flexShrink:0 }}>
                <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.1rem", color:"var(--accent)" }}>
                  {s.score}/{s.total}
                </div>
                <div style={{ color:"var(--text-muted)", fontSize:"0.75rem" }}>
                  {Math.round((s.score/s.total)*100)}%
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* History */}
      {!loading && tab === "history" && (
        <div className="fade-up fade-up-delay-2">
          {history.length === 0 && (
            <div style={{ textAlign:"center", padding:"60px 0" }}>
              <div style={{ fontSize:"3rem", marginBottom:"12px" }}>📝</div>
              <p style={{ color:"var(--text-muted)", marginBottom:"16px" }}>You haven't taken the quiz yet.</p>
              <button className="btn-accent" style={{ maxWidth:"200px", margin:"0 auto" }} onClick={() => navigate("/quiz")}>
                Start Quiz →
              </button>
            </div>
          )}
          {history.map((s, i) => {
            const p = Math.round((s.score/s.total)*100);
            const c = p>=70 ? "var(--success)" : p>=40 ? "var(--warning)" : "var(--danger)";
            return (
              <div key={s.id} style={{
                display:"flex", alignItems:"center", gap:"16px",
                background:"var(--card)", border:"1px solid var(--card-border)",
                borderRadius:"14px", padding:"16px 20px", marginBottom:"10px"
              }}>
                <span style={{ color:"var(--text-muted)", fontFamily:"'Syne',sans-serif", fontWeight:700, minWidth:"28px" }}>#{i+1}</span>
                <div style={{ flex:1 }}>
                  <div style={{ height:"4px", background:"rgba(255,255,255,0.06)", borderRadius:"2px" }}>
                    <div style={{ height:"100%", width:`${p}%`, borderRadius:"2px", background:c }} />
                  </div>
                  <p style={{ color:"var(--text-muted)", fontSize:"0.78rem", marginTop:"6px" }}>{formatDate(s.attemptedAt)}</p>
                </div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, color:c }}>{p}%</div>
                  <div style={{ color:"var(--text-muted)", fontSize:"0.78rem" }}>{s.score}/{s.total}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Leaderboard;
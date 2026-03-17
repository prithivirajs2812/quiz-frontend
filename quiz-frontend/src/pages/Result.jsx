import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

function Result() {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state?.result || "No Result";
  const score = location.state?.score ?? null;
  const total = location.state?.total ?? null;
  const pct = total ? Math.round((score / total) * 100) : null;

  const emoji = pct >= 80 ? "🏆" : pct >= 60 ? "⭐" : pct >= 40 ? "📚" : "💪";
  const msg = pct >= 80 ? "Outstanding!" : pct >= 60 ? "Well done!" : pct >= 40 ? "Keep studying!" : "Don't give up!";
  const barColor = pct >= 70 ? "var(--success)" : pct >= 40 ? "var(--warning)" : "var(--danger)";

  return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", padding:"24px" }}>
      <div style={{ width:"100%", maxWidth:"460px" }}>

        {/* Emoji */}
        <div className="fade-up" style={{ textAlign:"center", marginBottom:"32px" }}>
          <div style={{ fontSize:"5rem", marginBottom:"12px" }}>{emoji}</div>
          <h1 style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"2.2rem", letterSpacing:"-0.02em" }}>
            {msg}
          </h1>
        </div>

        {/* Score Card */}
        <div className="glass fade-up fade-up-delay-1" style={{ padding:"36px", textAlign:"center" }}>

          {pct !== null && (
            <>
              {/* Big Score */}
              <div style={{
                width:"120px", height:"120px", borderRadius:"50%", margin:"0 auto 24px",
                background:"linear-gradient(135deg, rgba(124,92,252,0.2), rgba(0,212,255,0.15))",
                border:"3px solid rgba(0,212,255,0.3)",
                display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
                boxShadow:"0 0 40px rgba(0,212,255,0.15)"
              }}>
                <span style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"2.2rem", color:"var(--accent)" }}>
                  {pct}%
                </span>
              </div>

              {/* Score breakdown */}
              <p style={{ color:"var(--text-muted)", marginBottom:"20px", fontSize:"0.95rem" }}>
                You got <strong style={{ color:"var(--text)" }}>{score}</strong> out of <strong style={{ color:"var(--text)" }}>{total}</strong> correct
              </p>

              {/* Progress bar */}
              <div style={{ height:"8px", background:"rgba(255,255,255,0.06)", borderRadius:"4px", marginBottom:"32px" }}>
                <div style={{
                  height:"100%", width:`${pct}%`, borderRadius:"4px",
                  background: barColor, transition:"width 1s ease", boxShadow:`0 0 10px ${barColor}66`
                }} />
              </div>
            </>
          )}

          {pct === null && (
            <p style={{ color:"var(--text)", marginBottom:"32px", fontSize:"1.1rem" }}>{result}</p>
          )}

          <div style={{ display:"flex", flexDirection:"column", gap:"12px" }}>
            <button className="btn-accent" onClick={() => navigate("/leaderboard")}>
              🏆 View Leaderboard
            </button>
            <button className="btn-outline" onClick={() => navigate("/dashboard")}>
              ← Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Result;
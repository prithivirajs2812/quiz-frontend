import React, { useEffect, useState } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";

function Quiz() {
  const [timeLeft, setTimeLeft] = useState(300);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [current, setCurrent] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const user = localStorage.getItem("user");
    if (!user) { alert("Please login first"); navigate("/login"); return; }
    fetchQuestions();
  }, []);

  useEffect(() => {
    if (submitted) return;
    if (timeLeft <= 0) { submitQuiz(); return; }
    const timer = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, submitted]);

  const fetchQuestions = async () => {
    try {
      const res = await API.get("/questions/all");
      const fetched = res.data;

      // ✅ If question count changed, reset exam lock so user can retake
      const savedCount = localStorage.getItem("questionCount");
      const currentCount = String(fetched.length);
      if (savedCount && savedCount !== currentCount) {
        localStorage.removeItem("examGiven");
      }
      localStorage.setItem("questionCount", currentCount);

      // Now check examGiven AFTER possibly resetting it
      if (localStorage.getItem("examGiven") === "true") {
        navigate("/result");
        return;
      }

      setQuestions(fetched);
    } catch (err) {
      alert("Backend not running or CORS issue");
    }
  };

  const selectOption = (qid, option) => setAnswers(prev => ({ ...prev, [qid]: option }));

  const submitQuiz = async () => {
    if (submitted) return;
    if (Object.keys(answers).length === 0) { alert("Please answer at least one question"); return; }
    setSubmitted(true);
    const username = localStorage.getItem("user");
    const email = localStorage.getItem("email");
    try {
      localStorage.setItem("examGiven", "true");
      const res = await API.post(
        `/quiz/submit?username=${encodeURIComponent(username)}&email=${encodeURIComponent(email)}`,
        answers
      );
      navigate("/result", { state: { result: res.data.message, score: res.data.score, total: res.data.total } });
    } catch (err) { alert("Error submitting quiz"); }
  };

  const mins = Math.floor(timeLeft / 60);
  const secs = (timeLeft % 60).toString().padStart(2, "0");
  const timerColor = timeLeft < 60 ? "var(--danger)" : timeLeft < 120 ? "var(--warning)" : "var(--accent)";
  const answered = Object.keys(answers).length;

  if (questions.length === 0) return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center" }}>
      <div style={{ textAlign:"center" }}>
        <div style={{ fontSize:"3rem", marginBottom:"16px" }}>⏳</div>
        <p style={{ color:"var(--text-muted)" }}>Loading questions...</p>
      </div>
    </div>
  );

  const q = questions[current];
  const progress = ((current + 1) / questions.length) * 100;

  return (
    <div style={{ minHeight:"100vh", padding:"24px", maxWidth:"680px", margin:"0 auto" }}>

      {/* Top Bar */}
      <div className="fade-up" style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"24px" }}>
        <div>
          <p style={{ color:"var(--text-muted)", fontSize:"0.8rem", textTransform:"uppercase", letterSpacing:"0.08em" }}>
            Question {current + 1} of {questions.length}
          </p>
          <p style={{ color:"var(--text-muted)", fontSize:"0.85rem", marginTop:"4px" }}>{answered} answered</p>
        </div>
        <div style={{
          background:"var(--card)", border:`1px solid ${timerColor}44`,
          borderRadius:"14px", padding:"10px 20px", textAlign:"center",
          boxShadow:`0 0 20px ${timerColor}22`
        }}>
          <p style={{ fontSize:"0.7rem", color:"var(--text-muted)", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:"2px" }}>Time Left</p>
          <p style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.4rem", color:timerColor }}>{mins}:{secs}</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="fade-up fade-up-delay-1" style={{ height:"4px", background:"rgba(255,255,255,0.06)", borderRadius:"2px", marginBottom:"28px" }}>
        <div style={{
          height:"100%", width:`${progress}%`, borderRadius:"2px",
          background:"linear-gradient(90deg, #7c5cfc, #00d4ff)", transition:"width 0.3s ease"
        }} />
      </div>

      {/* Question Card */}
      <div className="glass fade-up fade-up-delay-2" style={{ padding:"32px", marginBottom:"20px" }}>
        <p style={{ color:"var(--text-muted)", fontSize:"0.8rem", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:"12px" }}>
          Question {current + 1}
        </p>
        <h3 style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:"1.2rem", lineHeight:1.5, marginBottom:"28px" }}>
          {q.questionTitle}
        </h3>
        <div style={{ display:"flex", flexDirection:"column", gap:"12px" }}>
          {["optionA","optionB","optionC","optionD"].map((opt, idx) => {
            const selected = answers[q.id] === q[opt];
            const letters = ["A","B","C","D"];
            return (
              <button key={opt} onClick={() => selectOption(q.id, q[opt])} style={{
                display:"flex", alignItems:"center", gap:"16px",
                background: selected ? "rgba(0,212,255,0.1)" : "rgba(255,255,255,0.03)",
                border: selected ? "1px solid var(--accent)" : "1px solid rgba(255,255,255,0.07)",
                borderRadius:"14px", padding:"16px 20px", cursor:"pointer",
                transition:"all 0.2s", textAlign:"left", width:"100%",
                boxShadow: selected ? "0 0 20px rgba(0,212,255,0.1)" : "none"
              }}
              onMouseEnter={e => { if(!selected) e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }}
              onMouseLeave={e => { if(!selected) e.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}>
                <span style={{
                  width:"32px", height:"32px", borderRadius:"8px", flexShrink:0,
                  background: selected ? "var(--accent)" : "rgba(255,255,255,0.08)",
                  display:"flex", alignItems:"center", justifyContent:"center",
                  fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:"0.85rem",
                  color: selected ? "#000" : "var(--text-muted)", transition:"all 0.2s"
                }}>{letters[idx]}</span>
                <span style={{ color:"var(--text)", fontSize:"0.95rem" }}>{q[opt]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Navigation */}
      <div className="fade-up fade-up-delay-3" style={{ display:"flex", gap:"12px" }}>
        <button onClick={() => setCurrent(prev => Math.max(0, prev - 1))} disabled={current === 0} style={{
          flex:1, background:"var(--card)", border:"1px solid var(--card-border)",
          borderRadius:"12px", padding:"14px", cursor:current===0?"not-allowed":"pointer",
          color: current===0 ? "var(--text-muted)" : "var(--text)",
          fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:"0.9rem",
          opacity: current===0 ? 0.4 : 1, transition:"all 0.2s"
        }}>← Previous</button>

        {current < questions.length - 1 ? (
          <button onClick={() => setCurrent(prev => Math.min(questions.length - 1, prev + 1))} style={{
            flex:1, background:"linear-gradient(135deg, rgba(124,92,252,0.3), rgba(0,212,255,0.2))",
            border:"1px solid rgba(0,212,255,0.3)", borderRadius:"12px", padding:"14px",
            cursor:"pointer", color:"var(--text)", fontFamily:"'Syne',sans-serif",
            fontWeight:600, fontSize:"0.9rem", transition:"all 0.2s"
          }}>Next →</button>
        ) : (
          <button onClick={submitQuiz} style={{
            flex:2, background:"linear-gradient(135deg, #7c5cfc, #00d4ff)",
            border:"none", borderRadius:"12px", padding:"14px",
            cursor:"pointer", color:"#fff", fontFamily:"'Syne',sans-serif",
            fontWeight:700, fontSize:"0.95rem", boxShadow:"0 4px 24px rgba(0,212,255,0.3)"
          }}>Submit Quiz ✓</button>
        )}
      </div>

      {/* Question Dots */}
      <div className="fade-up fade-up-delay-4" style={{ display:"flex", flexWrap:"wrap", gap:"8px", marginTop:"24px", justifyContent:"center" }}>
        {questions.map((qu, idx) => (
          <button key={idx} onClick={() => setCurrent(idx)} style={{
            width:"32px", height:"32px", borderRadius:"8px", border:"none",
            cursor:"pointer", fontSize:"0.75rem", fontWeight:600,
            fontFamily:"'Syne',sans-serif", transition:"all 0.15s",
            background: idx===current ? "linear-gradient(135deg, #7c5cfc, #00d4ff)"
              : answers[qu.id] ? "rgba(0,229,160,0.2)" : "rgba(255,255,255,0.06)",
            color: idx===current ? "#fff" : answers[qu.id] ? "var(--success)" : "var(--text-muted)"
          }}>{idx + 1}</button>
        ))}
      </div>
    </div>
  );
}

export default Quiz;
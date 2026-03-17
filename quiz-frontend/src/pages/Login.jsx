import React, { useState } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const loginUser = async (e) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Please fill in all fields"); return; }
    setLoading(true);
    try {
      const res = await API.post("/auth/login", { email, password });
      const data = res.data;
      if (data.message !== "Login Successful") { setError(data.message); setLoading(false); return; }
      localStorage.setItem("user", data.name);
      localStorage.setItem("email", data.email);
      localStorage.setItem("role", data.role);
      navigate("/dashboard");
    } catch (err) {
      setError("Cannot connect to server. Is the backend running?");
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", padding:"24px" }}>
      <div style={{ width:"100%", maxWidth:"420px" }}>

        <div className="fade-up" style={{ textAlign:"center", marginBottom:"40px" }}>
          <div style={{
            width:"56px", height:"56px", borderRadius:"16px",
            background:"linear-gradient(135deg, #7c5cfc, #00d4ff)",
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:"24px", margin:"0 auto 16px", boxShadow:"0 8px 32px rgba(0,212,255,0.3)"
          }}>⚡</div>
          <h1 style={{ fontFamily:"'Syne', sans-serif", fontWeight:800, fontSize:"2rem", letterSpacing:"-0.02em" }}>QuizApp</h1>
          <p style={{ color:"var(--text-muted)", marginTop:"6px", fontSize:"0.95rem" }}>Sign in to your account</p>
        </div>

        <div className="glass fade-up fade-up-delay-1" style={{ padding:"36px" }}>
          {error && (
            <div style={{
              background:"rgba(255,78,106,0.1)", border:"1px solid rgba(255,78,106,0.25)",
              borderRadius:"10px", padding:"12px 16px", marginBottom:"20px",
              color:"var(--danger)", fontSize:"0.875rem"
            }}>⚠️ {error}</div>
          )}
          <form onSubmit={loginUser}>
            <div style={{ marginBottom:"20px" }}>
              <label className="label">Email</label>
              <input type="email" className="input-dark" placeholder="you@example.com"
                value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div style={{ marginBottom:"28px" }}>
              <label className="label">Password</label>
              <input type="password" className="input-dark" placeholder="••••••••"
                value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <button type="submit" className="btn-accent" disabled={loading}>
              {loading ? "Signing in..." : "Sign In →"}
            </button>
          </form>
          <p style={{ textAlign:"center", marginTop:"24px", color:"var(--text-muted)", fontSize:"0.9rem" }}>
            No account?{" "}
            <span onClick={() => navigate("/register")} style={{ color:"var(--accent)", cursor:"pointer", fontWeight:500 }}>
              Create one
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
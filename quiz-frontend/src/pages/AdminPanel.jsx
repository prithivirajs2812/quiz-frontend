import React, { useEffect, useState } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";

const emptyForm = { questionTitle:"", optionA:"", optionB:"", optionC:"", optionD:"", correctAnswer:"" };

function AdminPanel() {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    const role = localStorage.getItem("role");
    if (role !== "ADMIN") { alert("Admins only!"); navigate("/dashboard"); return; }
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try { const res = await API.get("/questions/all"); setQuestions(res.data); }
    catch { alert("Failed to load questions"); }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const { questionTitle, optionA, optionB, optionC, optionD, correctAnswer } = form;
    if (!questionTitle||!optionA||!optionB||!optionC||!optionD||!correctAnswer) { alert("Fill all fields"); return false; }
    if (![form.optionA,form.optionB,form.optionC,form.optionD].includes(correctAnswer)) {
      alert("Correct Answer must match one of the options"); return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      if (editingId) { await API.put(`/questions/update/${editingId}`, form); }
      else { await API.post("/questions/add", form); }
      setForm(emptyForm); setEditingId(null); fetchQuestions();
    } catch { alert("Error saving question"); }
    setLoading(false);
  };

  const handleEdit = (q) => {
    setEditingId(q.id);
    setForm({ questionTitle:q.questionTitle, optionA:q.optionA, optionB:q.optionB, optionC:q.optionC, optionD:q.optionD, correctAnswer:q.correctAnswer });
    window.scrollTo({ top:0, behavior:"smooth" });
  };

  const handleDelete = async (id) => {
    try { await API.delete(`/questions/delete/${id}`); setDeleteId(null); fetchQuestions(); }
    catch { alert("Error deleting"); }
  };

  const inputRow = (field, placeholder) => (
    <div style={{ marginBottom:"16px" }}>
      <label className="label">{field}</label>
      <input name={field} className="input-dark" placeholder={placeholder}
        value={form[field]} onChange={handleChange} />
    </div>
  );

  return (
    <div style={{ minHeight:"100vh", padding:"40px 24px", maxWidth:"760px", margin:"0 auto" }}>

      {/* Header */}
      <div className="fade-up" style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"32px" }}>
        <div>
          <h2 style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.8rem" }}>🛠️ Admin Panel</h2>
          <p style={{ color:"var(--text-muted)", fontSize:"0.875rem", marginTop:"4px" }}>{questions.length} questions in database</p>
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

      {/* Form */}
      <div className="glass fade-up fade-up-delay-1" style={{ padding:"28px", marginBottom:"32px" }}>
        <h4 style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, marginBottom:"24px", fontSize:"1.05rem" }}>
          {editingId ? "✏️ Edit Question" : "➕ Add New Question"}
        </h4>

        {inputRow("questionTitle","Enter your question...")}

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"12px" }}>
          {["optionA","optionB","optionC","optionD"].map(opt => (
            <div key={opt}>
              <label className="label">{opt.replace("option","Option ")}</label>
              <input name={opt} className="input-dark" placeholder={`Option ${opt.slice(-1).toUpperCase()}`}
                value={form[opt]} onChange={handleChange} />
            </div>
          ))}
        </div>

        <div style={{ marginTop:"16px", marginBottom:"24px" }}>
          <label className="label">Correct Answer</label>
          <select name="correctAnswer" className="input-dark" value={form.correctAnswer} onChange={handleChange}>
            <option value="">-- Select correct answer --</option>
            {["optionA","optionB","optionC","optionD"].filter(o => form[o]).map(o => (
              <option key={o} value={form[o]}>{form[o]}</option>
            ))}
          </select>
        </div>

        <div style={{ display:"flex", gap:"12px" }}>
          <button onClick={handleSubmit} disabled={loading} className="btn-accent" style={{ flex:2 }}>
            {loading ? "Saving..." : editingId ? "Update Question" : "Add Question"}
          </button>
          {editingId && (
            <button onClick={() => { setForm(emptyForm); setEditingId(null); }} className="btn-outline" style={{ flex:1 }}>
              Cancel
            </button>
          )}
        </div>
      </div>

      {/* Questions List */}
      <h4 className="fade-up fade-up-delay-2" style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, marginBottom:"16px" }}>
        All Questions
      </h4>

      {questions.length === 0 && (
        <div style={{ textAlign:"center", padding:"40px", color:"var(--text-muted)" }}>
          No questions yet. Add one above!
        </div>
      )}

      {questions.map((q, i) => (
        <div key={q.id} className="glass fade-up" style={{
          padding:"20px 24px", marginBottom:"12px",
          animationDelay:`${0.1 + i*0.04}s`, opacity:0, animationFillMode:"forwards"
        }}>
          {deleteId === q.id ? (
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:"12px" }}>
              <p style={{ color:"var(--danger)", fontWeight:500 }}>Delete this question?</p>
              <div style={{ display:"flex", gap:"8px" }}>
                <button onClick={() => handleDelete(q.id)} style={{
                  background:"rgba(255,78,106,0.15)", color:"var(--danger)",
                  border:"1px solid rgba(255,78,106,0.3)", borderRadius:"8px",
                  padding:"8px 16px", cursor:"pointer", fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:"0.85rem"
                }}>Yes, delete</button>
                <button onClick={() => setDeleteId(null)} style={{
                  background:"var(--card)", color:"var(--text-muted)",
                  border:"1px solid var(--card-border)", borderRadius:"8px",
                  padding:"8px 16px", cursor:"pointer", fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:"0.85rem"
                }}>Cancel</button>
              </div>
            </div>
          ) : (
            <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:"16px" }}>
              <div style={{ flex:1 }}>
                <p style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, marginBottom:"10px", fontSize:"0.95rem" }}>
                  <span style={{ color:"var(--text-muted)", marginRight:"8px" }}>Q{i+1}.</span>{q.questionTitle}
                </p>
                <div style={{ display:"flex", flexWrap:"wrap", gap:"8px" }}>
                  {["optionA","optionB","optionC","optionD"].map(opt => (
                    <span key={opt} style={{
                      background: q[opt]===q.correctAnswer ? "rgba(0,229,160,0.12)" : "rgba(255,255,255,0.05)",
                      border: q[opt]===q.correctAnswer ? "1px solid rgba(0,229,160,0.3)" : "1px solid var(--card-border)",
                      color: q[opt]===q.correctAnswer ? "var(--success)" : "var(--text-muted)",
                      borderRadius:"8px", padding:"4px 12px", fontSize:"0.8rem"
                    }}>{q[opt]}{q[opt]===q.correctAnswer && " ✓"}</span>
                  ))}
                </div>
              </div>
              <div style={{ display:"flex", gap:"8px", flexShrink:0 }}>
                <button onClick={() => handleEdit(q)} style={{
                  background:"rgba(255,184,0,0.1)", color:"var(--warning)",
                  border:"1px solid rgba(255,184,0,0.25)", borderRadius:"8px",
                  padding:"8px 14px", cursor:"pointer", fontSize:"0.85rem",
                  fontFamily:"'Syne',sans-serif", fontWeight:600
                }}>Edit</button>
                <button onClick={() => setDeleteId(q.id)} style={{
                  background:"rgba(255,78,106,0.1)", color:"var(--danger)",
                  border:"1px solid rgba(255,78,106,0.25)", borderRadius:"8px",
                  padding:"8px 14px", cursor:"pointer", fontSize:"0.85rem",
                  fontFamily:"'Syne',sans-serif", fontWeight:600
                }}>Delete</button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default AdminPanel;
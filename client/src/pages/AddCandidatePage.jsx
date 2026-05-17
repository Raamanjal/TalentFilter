import { useState } from "react";
import axios from "axios";
import SkillsInput from "../components/SkillsInput";

const initialForm = { name: "", email: "", skills: [], experience: "", bio: "" };

export default function AddCandidatePage() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const set = (field, val) => setForm((f) => ({ ...f, [field]: val }));

  const submit = async (e) => {
    e.preventDefault();
    setSuccess(""); setError("");
    if (!form.name || !form.email || form.skills.length === 0 || form.experience === "") {
      setError("Please fill in all required fields and add at least one skill.");
      return;
    }
    setLoading(true);
    try {
      await axios.post("/api/candidates", {
        ...form,
        experience: Number(form.experience),
      });
      setSuccess(`${form.name} has been added to the talent pool.`);
      setForm(initialForm);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to add candidate.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h2>Add Candidate</h2>
        <p>Register a new candidate profile in your talent pool</p>
      </div>
      <div className="page-content">
        <div className="card" style={{ maxWidth: 620 }}>
          <div className="card-title">Candidate Details</div>

          {success && <div className="alert alert-success">✓ {success}</div>}
          {error && <div className="alert alert-error">⚠ {error}</div>}

          <form onSubmit={submit}>
            <div className="form-grid">
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  placeholder="Rahul Sharma"
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  placeholder="rahul@example.com"
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Skills *</label>
              <SkillsInput
                value={form.skills}
                onChange={(skills) => set("skills", skills)}
                placeholder="Type a skill and press Enter (e.g. React, Node.js)"
              />
              <div className="form-hint">Press Enter or comma to add each skill</div>
            </div>

            <div className="form-group" style={{ maxWidth: 180 }}>
              <label>Experience (years) *</label>
              <input
                type="number"
                min="0"
                max="50"
                step="0.5"
                placeholder="2"
                value={form.experience}
                onChange={(e) => set("experience", e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Bio / Projects <span style={{ color: "var(--text-3)", fontWeight: 400 }}>(optional)</span></label>
              <textarea
                placeholder="Brief description of projects, background, or achievements..."
                value={form.bio}
                onChange={(e) => set("bio", e.target.value)}
              />
            </div>

            <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <span className="loading-spinner" /> : null}
                {loading ? "Adding..." : "Add Candidate"}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setForm(initialForm)}>
                Clear
              </button>
            </div>
          </form>
        </div>

        <div className="card" style={{ maxWidth: 620, marginTop: 16 }}>
          <div className="card-title" style={{ marginBottom: 8 }}>Quick Add — Multiple Candidates</div>
          <p style={{ fontSize: "0.82rem", color: "var(--text-2)", lineHeight: 1.5 }}>
            For bulk imports, consider using the API endpoint directly:
            <code style={{ fontFamily: "var(--mono)", background: "var(--surface-2)", padding: "1px 6px", borderRadius: 4, marginLeft: 4 }}>
              POST /api/candidates
            </code>
          </p>
        </div>
      </div>
    </>
  );
}

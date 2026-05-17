import { useState, useEffect } from "react";
import axios from "axios";

export default function CandidatesPage() {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState(null);

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await axios.get("/api/candidates");
      setCandidates(res.data);
    } catch {
      setError("Failed to load candidates.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const deleteCandidate = async (id) => {
    if (!confirm("Delete this candidate?")) return;
    setDeleting(id);
    try {
      await axios.delete(`/api/candidates/${id}`);
      setCandidates((prev) => prev.filter((c) => c._id !== id));
    } catch {
      setError("Failed to delete candidate.");
    } finally {
      setDeleting(null);
    }
  };

  const filtered = candidates.filter((c) => {
    const q = search.toLowerCase();
    return (
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.skills.some((s) => s.toLowerCase().includes(q))
    );
  });

  const highExp = candidates.filter((c) => c.experience >= 5).length;
  const totalSkills = [...new Set(candidates.flatMap((c) => c.skills.map((s) => s.toLowerCase())))].length;

  return (
    <>
      <div className="page-header">
        <h2>All Candidates</h2>
        <p>Browse and manage your talent pool</p>
      </div>
      <div className="page-content">
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-value">{candidates.length}</div>
            <div className="stat-label">Total Candidates</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{totalSkills}</div>
            <div className="stat-label">Unique Skills</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{highExp}</div>
            <div className="stat-label">5+ Years Exp.</div>
          </div>
        </div>

        <div style={{ marginBottom: "16px" }}>
          <input
            type="text"
            placeholder="Search by name, email, or skill..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ maxWidth: "360px" }}
          />
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="empty-state">
            <span className="loading-spinner" /> <span style={{ marginLeft: 8 }}>Loading...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <h3>{search ? "No candidates match your search" : "No candidates yet"}</h3>
            <p>{search ? "Try a different keyword" : 'Use "Add Candidate" to get started'}</p>
          </div>
        ) : (
          <div className="candidates-grid">
            {filtered.map((c) => (
              <div key={c._id} className="candidate-card">
                <div className="candidate-header">
                  <div>
                    <div className="candidate-name">{c.name}</div>
                    <div className="candidate-email">{c.email}</div>
                  </div>
                  <span className="candidate-exp">{c.experience}yr</span>
                </div>
                {c.bio && (
                  <p style={{ fontSize: "0.8rem", color: "var(--text-2)", marginBottom: "8px", lineHeight: 1.5 }}>
                    {c.bio}
                  </p>
                )}
                <div className="candidate-skills">
                  {c.skills.map((skill) => (
                    <span key={skill} className="tag tag-default">{skill}</span>
                  ))}
                </div>
                <div style={{ marginTop: "12px", display: "flex", justifyContent: "flex-end" }}>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => deleteCandidate(c._id)}
                    disabled={deleting === c._id}
                  >
                    {deleting === c._id ? <span className="loading-spinner" /> : "Remove"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

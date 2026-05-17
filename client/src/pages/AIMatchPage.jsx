import { useState } from "react";
import axios from "axios";
import SkillsInput from "../components/SkillsInput";
import ResultCard from "../components/ResultCard";

const initialJob = {
  jobTitle: "",
  jobDescription: "",
  requiredSkills: [],
  preferredSkills: [],
  minExperience: "",
};

export default function AIMatchPage() {
  const [job, setJob] = useState(initialJob);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [elapsed, setElapsed] = useState(null);

  const setField = (f, v) => setJob((j) => ({ ...j, [f]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setResults(null); setElapsed(null);
    if (job.requiredSkills.length === 0) {
      setError("Please enter at least one required skill.");
      return;
    }
    setLoading(true);
    const t0 = Date.now();
    try {
      const res = await axios.post("/api/match/ai", {
        jobTitle: job.jobTitle,
        jobDescription: job.jobDescription,
        requiredSkills: job.requiredSkills,
        preferredSkills: job.preferredSkills,
        minExperience: Number(job.minExperience) || 0,
      });
      setResults(res.data.results);
      setElapsed(((Date.now() - t0) / 1000).toFixed(1));
    } catch (err) {
      setError(err.response?.data?.error || "AI shortlisting failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h2>AI Shortlisting</h2>
        <p>Powered by OpenRouter — intelligent candidate ranking with explanations</p>
      </div>
      <div className="page-content">
        <div style={{ display: "grid", gridTemplateColumns: "360px 1fr", gap: "20px", alignItems: "start" }}>
          {/* Job form */}
          <div>
            <div className="card">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "7px",
                  marginBottom: "16px",
                  padding: "10px 12px",
                  background: "var(--ai-light)",
                  borderRadius: "var(--radius-sm)",
                  border: "1px solid #ddd6fe",
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--ai-accent)">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
                <span style={{ fontSize: "0.78rem", color: "var(--ai-accent)", fontWeight: 600 }}>
                  AI Model: GPT-4o Mini via OpenRouter
                </span>
              </div>

              {error && <div className="alert alert-error">{error}</div>}

              <form onSubmit={submit}>
                <div className="form-group">
                  <label>Job Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Senior Full-Stack Developer"
                    value={job.jobTitle}
                    onChange={(e) => setField("jobTitle", e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Job Description <span style={{ color: "var(--text-3)", fontWeight: 400 }}>(optional)</span></label>
                  <textarea
                    placeholder="Brief description of the role, responsibilities, team..."
                    value={job.jobDescription}
                    onChange={(e) => setField("jobDescription", e.target.value)}
                    style={{ minHeight: 70 }}
                  />
                </div>
                <div className="form-group">
                  <label>Required Skills *</label>
                  <SkillsInput
                    value={job.requiredSkills}
                    onChange={(s) => setField("requiredSkills", s)}
                    placeholder="e.g. React, Node.js"
                  />
                </div>
                <div className="form-group">
                  <label>Preferred Skills</label>
                  <SkillsInput
                    value={job.preferredSkills}
                    onChange={(s) => setField("preferredSkills", s)}
                    placeholder="e.g. AWS, Docker"
                  />
                </div>
                <div className="form-group">
                  <label>Min. Experience (years)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    placeholder="0"
                    value={job.minExperience}
                    onChange={(e) => setField("minExperience", e.target.value)}
                    style={{ maxWidth: "120px" }}
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-ai"
                  style={{ width: "100%" }}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="loading-spinner" />
                      Analyzing with AI...
                    </>
                  ) : (
                    <>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                      </svg>
                      Run AI Shortlisting
                    </>
                  )}
                </button>
              </form>
            </div>

            {loading && (
              <div className="card" style={{ marginTop: 12, textAlign: "center", padding: "20px" }}>
                <span className="loading-spinner" style={{ width: 20, height: 20, borderWidth: 2.5 }} />
                <p style={{ marginTop: 10, fontSize: "0.84rem", color: "var(--text-2)" }}>
                  AI is analyzing candidate profiles...
                </p>
                <p style={{ fontSize: "0.75rem", color: "var(--text-3)", marginTop: 4 }}>
                  This may take 5–15 seconds
                </p>
              </div>
            )}
          </div>

          {/* Results */}
          <div>
            {results === null && !loading && (
              <div className="empty-state" style={{ paddingTop: 80 }}>
                <h3>Run AI analysis to see ranked candidates</h3>
                <p>AI will explain why each candidate is or isn't suitable</p>
              </div>
            )}

            {results && results.length === 0 && (
              <div className="empty-state">
                <h3>No candidates found</h3>
                <p>Add candidates to the talent pool first</p>
              </div>
            )}

            {results && results.length > 0 && (
              <>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "12px",
                  }}
                >
                  <div className="section-label" style={{ margin: 0 }}>
                    {results.length} Candidates — AI Ranked
                  </div>
                  {elapsed && (
                    <span style={{ fontSize: "0.75rem", color: "var(--text-3)", fontFamily: "var(--mono)" }}>
                      Completed in {elapsed}s
                    </span>
                  )}
                </div>
                {results.map((r, i) => (
                  <ResultCard key={r._id} candidate={r} index={i} showAI={true} />
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

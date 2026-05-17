import { useState } from "react";
import axios from "axios";
import SkillsInput from "../components/SkillsInput";
import ResultCard from "../components/ResultCard";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

const initialJob = { requiredSkills: [], preferredSkills: [], minExperience: "" };

export default function MatchPage() {
  const [job, setJob] = useState(initialJob);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const setField = (f, v) => setJob((j) => ({ ...j, [f]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setResults(null);
    if (job.requiredSkills.length === 0) {
      setError("Please enter at least one required skill.");
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post("/api/match", {
        requiredSkills: job.requiredSkills,
        preferredSkills: job.preferredSkills,
        minExperience: Number(job.minExperience) || 0,
      });
      setResults(res.data.results);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to fetch results.");
    } finally {
      setLoading(false);
    }
  };

  const chartData = results
    ? results.slice(0, 10).map((r) => ({ name: r.name.split(" ")[0], score: r.matchScore }))
    : [];

  const getBarColor = (score) => score >= 75 ? "var(--green)" : score >= 40 ? "var(--amber)" : "var(--red)";

  return (
    <>
      <div className="page-header">
        <h2>Match & Shortlist</h2>
        <p>Find the best-fit candidates using skill and experience matching</p>
      </div>
      <div className="page-content">
        <div style={{ display: "grid", gridTemplateColumns: "340px 1fr", gap: "20px", alignItems: "start" }}>
          {/* Job form */}
          <div>
            <div className="card">
              <div className="card-title">Job Requirements</div>
              {error && <div className="alert alert-error">{error}</div>}
              <form onSubmit={submit}>
                <div className="form-group">
                  <label>Required Skills *</label>
                  <SkillsInput
                    value={job.requiredSkills}
                    onChange={(s) => setField("requiredSkills", s)}
                    placeholder="e.g. React, Node.js"
                  />
                </div>
                <div className="form-group">
                  <label>Preferred Skills <span style={{ color: "var(--text-3)", fontWeight: 400 }}>(bonus)</span></label>
                  <SkillsInput
                    value={job.preferredSkills}
                    onChange={(s) => setField("preferredSkills", s)}
                    placeholder="e.g. AWS, Docker"
                  />
                </div>
                <div className="form-group">
                  <label>Minimum Experience (years)</label>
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
                <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={loading}>
                  {loading ? <span className="loading-spinner" /> : null}
                  {loading ? "Matching..." : "Find Candidates"}
                </button>
              </form>
            </div>

            {results && (
              <div className="card" style={{ marginTop: "16px" }}>
                <div className="card-title">Summary</div>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {[
                    { label: "High Match", val: results.filter(r => r.tier === "High").length, color: "var(--green)" },
                    { label: "Medium Match", val: results.filter(r => r.tier === "Medium").length, color: "var(--amber)" },
                    { label: "Low Match", val: results.filter(r => r.tier === "Low").length, color: "var(--red)" },
                  ].map(({ label, val, color }) => (
                    <div key={label} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.84rem" }}>
                      <span style={{ color: "var(--text-2)" }}>{label}</span>
                      <span style={{ fontWeight: 700, color }}>{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Results */}
          <div>
            {results === null && !loading && (
              <div className="empty-state" style={{ paddingTop: 80 }}>
                <h3>Enter job requirements to find candidates</h3>
                <p>Results will appear here after matching</p>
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
                <div className="card" style={{ marginBottom: "16px" }}>
                  <div className="card-title">Match Scores</div>
                  <ResponsiveContainer width="100%" height={160}>
                    <BarChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--text-2)" }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "var(--text-3)" }} />
                      <Tooltip
                        formatter={(v) => [`${v}%`, "Score"]}
                        contentStyle={{ fontSize: 12, borderRadius: 6, border: "1px solid var(--border)" }}
                      />
                      <Bar dataKey="score" radius={[3, 3, 0, 0]}>
                        {chartData.map((entry, i) => (
                          <Cell key={i} fill={getBarColor(entry.score)} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="section-label">{results.length} Candidates Ranked</div>
                {results.map((r, i) => (
                  <ResultCard key={r._id} candidate={r} index={i} showAI={false} />
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

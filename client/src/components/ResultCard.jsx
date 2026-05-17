export default function ResultCard({ candidate, index, showAI = false }) {
  const score = showAI && candidate.aiScore != null ? candidate.aiScore : candidate.matchScore;
  const rank = index + 1;

  const scoreClass = score >= 75 ? "score-high" : score >= 40 ? "score-med" : "score-low";
  const barClass = score >= 75 ? "bar-high" : score >= 40 ? "bar-med" : "bar-low";
  const rankClass = rank === 1 ? "rank-1" : rank === 2 ? "rank-2" : rank === 3 ? "rank-3" : "rank-other";

  const requiredMatched = candidate.requiredSkillsMatched || [];
  const preferredMatched = candidate.preferredSkillsMatched || [];
  const matchedSet = new Set([...requiredMatched.map(s => s.toLowerCase()), ...preferredMatched.map(s => s.toLowerCase())]);

  return (
    <div className="result-card">
      <div className="result-header">
        <div className={`rank-badge ${rankClass}`}>#{rank}</div>
        <div className="result-info">
          <div className="result-name">{candidate.name}</div>
          <div className="result-email">{candidate.email}</div>
        </div>
        <div className="score-section">
          <div className={`score-value ${scoreClass}`}>{score}%</div>
          <span className={`tier-badge tier-${candidate.tier}`}>{candidate.tier}</span>
        </div>
      </div>

      <div className="result-body">
        <div className="result-skills">
          <div className="result-skills-label">Skills</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
            {candidate.skills.map((skill) => {
              const isRequired = requiredMatched.map(s => s.toLowerCase()).includes(skill.toLowerCase());
              const isPreferred = preferredMatched.map(s => s.toLowerCase()).includes(skill.toLowerCase());
              return (
                <span
                  key={skill}
                  className={`tag ${isRequired ? "tag-match" : isPreferred ? "tag-preferred" : "tag-default"}`}
                >
                  {skill}
                </span>
              );
            })}
          </div>
        </div>

        <div style={{ display: "flex", gap: "16px", fontSize: "0.8rem", color: "var(--text-2)", marginTop: "8px" }}>
          <span>
            <span style={{ fontWeight: 600, color: "var(--text)" }}>{requiredMatched.length}</span> of {' '}
            <span style={{ fontWeight: 600, color: "var(--text)" }}>{(candidate.requiredSkillsMatched?.length || 0) + ((candidate.skills.length - requiredMatched.length) > 0 ? '?' : '0')}</span>
            {' '}required skills
          </span>
          <span>
            <span style={{ fontWeight: 600, color: "var(--text)" }}>{candidate.experience}yr</span> experience
            {candidate.experienceMet
              ? <span style={{ color: "var(--green)", marginLeft: "4px" }}>✓</span>
              : <span style={{ color: "var(--red)", marginLeft: "4px" }}>✗</span>}
          </span>
        </div>

        <div className="score-bar-wrap" style={{ marginTop: "12px" }}>
          <div className={`score-bar ${barClass}`} style={{ width: `${score}%` }} />
        </div>

        {showAI && candidate.recommendation && (
          <div className="ai-block">
            <div className="ai-label">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
              AI Analysis
            </div>
            <p className="ai-text">{candidate.recommendation}</p>

            {((candidate.strengths && candidate.strengths.length > 0) || (candidate.gaps && candidate.gaps.length > 0)) && (
              <div className="ai-lists">
                {candidate.strengths && candidate.strengths.length > 0 && (
                  <div>
                    <div className="ai-list-label strengths">Strengths</div>
                    <ul className="ai-list">
                      {candidate.strengths.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                )}
                {candidate.gaps && candidate.gaps.length > 0 && (
                  <div>
                    <div className="ai-list-label gaps">Gaps</div>
                    <ul className="ai-list">
                      {candidate.gaps.map((g, i) => <li key={i}>{g}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

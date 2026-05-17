const express = require("express");
const router = express.Router();
const Candidate = require("../models/Candidate");
const fetch = require("node-fetch");

// Basic match logic
function matchCandidates(candidates, job) {
  return candidates
    .map((candidate) => {
      const normalizedCandidateSkills = candidate.skills.map((s) => s.toLowerCase());
      const normalizedRequired = job.requiredSkills.map((s) => s.toLowerCase());
      const normalizedPreferred = (job.preferredSkills || []).map((s) => s.toLowerCase());

      const requiredMatched = normalizedRequired.filter((s) =>
        normalizedCandidateSkills.includes(s)
      );
      const preferredMatched = normalizedPreferred.filter((s) =>
        normalizedCandidateSkills.includes(s)
      );

      const requiredScore =
        normalizedRequired.length > 0
          ? requiredMatched.length / normalizedRequired.length
          : 1;

      const preferredBonus =
        normalizedPreferred.length > 0
          ? (preferredMatched.length / normalizedPreferred.length) * 0.2
          : 0;

      const expMet = candidate.experience >= (job.minExperience || 0);
      const expScore = expMet ? 1 : candidate.experience / Math.max(job.minExperience, 1);

      const totalScore = Math.min(1, requiredScore * 0.7 + expScore * 0.1 + preferredBonus + requiredScore * 0.2);

      let tier = "Low";
      if (totalScore >= 0.75) tier = "High";
      else if (totalScore >= 0.4) tier = "Medium";

      return {
        _id: candidate._id,
        name: candidate.name,
        email: candidate.email,
        skills: candidate.skills,
        experience: candidate.experience,
        bio: candidate.bio,
        matchScore: Math.round(totalScore * 100),
        requiredSkillsMatched: requiredMatched,
        preferredSkillsMatched: preferredMatched,
        experienceMet: expMet,
        tier,
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}

// POST /api/match - Basic shortlisting
router.post("/", async (req, res) => {
  try {
    const { requiredSkills, minExperience, preferredSkills } = req.body;
    if (!requiredSkills || !Array.isArray(requiredSkills)) {
      return res.status(400).json({ error: "requiredSkills array is required." });
    }
    const candidates = await Candidate.find();
    const results = matchCandidates(candidates, { requiredSkills, minExperience, preferredSkills });
    res.json({ results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/match/ai - AI-based shortlisting
router.post("/ai", async (req, res) => {
  try {
    const { requiredSkills, minExperience, preferredSkills, jobTitle, jobDescription } = req.body;
    if (!requiredSkills || !Array.isArray(requiredSkills)) {
      return res.status(400).json({ error: "requiredSkills array is required." });
    }

    const candidates = await Candidate.find();
    if (candidates.length === 0) {
      return res.status(404).json({ error: "No candidates found in database." });
    }

    // First do basic match to pre-rank
    const preRanked = matchCandidates(candidates, { requiredSkills, minExperience, preferredSkills });

    // Build prompt
    const candidateList = preRanked
      .map(
        (c, i) =>
          `${i + 1}. ${c.name} | Skills: ${c.skills.join(", ")} | Experience: ${c.experience} years | Bio: ${c.bio || "N/A"}`
      )
      .join("\n");

    const prompt = `You are a senior technical recruiter. Analyze these candidates for the following role and return a JSON response ONLY.

Job Title: ${jobTitle || "Software Developer"}
Required Skills: ${requiredSkills.join(", ")}
Minimum Experience: ${minExperience || 0} years
Preferred Skills: ${(preferredSkills || []).join(", ") || "None"}
Job Description: ${jobDescription || "Not provided"}

Candidates:
${candidateList}

Return ONLY a valid JSON array (no markdown, no explanation outside JSON) with this structure:
[
  {
    "name": "Candidate Name",
    "rank": 1,
    "aiScore": 85,
    "recommendation": "2-3 sentence explanation of why this candidate is suitable or not",
    "strengths": ["strength1", "strength2"],
    "gaps": ["gap1"]
  }
]

Rank ALL candidates from best to worst fit. Be honest about gaps.`;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "Candidate Shortlisting System",
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return res.status(502).json({ error: `OpenRouter error: ${errText}` });
    }

    const aiData = await response.json();
    const rawContent = aiData.choices?.[0]?.message?.content || "[]";

    let aiResults = [];
    try {
      // Strip markdown code fences if present
      const cleaned = rawContent.replace(/```json|```/g, "").trim();
      aiResults = JSON.parse(cleaned);
    } catch {
      return res.status(500).json({ error: "Failed to parse AI response.", raw: rawContent });
    }

    // Merge AI results with pre-ranked data
    const merged = preRanked.map((candidate) => {
      const aiMatch = aiResults.find(
        (a) => a.name?.toLowerCase() === candidate.name?.toLowerCase()
      );
      return {
        ...candidate,
        aiScore: aiMatch?.aiScore ?? null,
        aiRank: aiMatch?.rank ?? null,
        recommendation: aiMatch?.recommendation ?? "No AI analysis available.",
        strengths: aiMatch?.strengths ?? [],
        gaps: aiMatch?.gaps ?? [],
      };
    });

    // Sort by AI rank if available, else by matchScore
    merged.sort((a, b) => {
      if (a.aiRank && b.aiRank) return a.aiRank - b.aiRank;
      return b.matchScore - a.matchScore;
    });

    res.json({ results: merged });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

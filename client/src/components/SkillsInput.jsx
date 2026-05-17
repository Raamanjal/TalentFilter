import { useState } from "react";

export default function SkillsInput({ value, onChange, placeholder = "Type a skill and press Enter" }) {
  const [input, setInput] = useState("");

  const add = (raw) => {
    const skill = raw.trim();
    if (skill && !value.includes(skill)) {
      onChange([...value, skill]);
    }
    setInput("");
  };

  const handleKey = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add(input);
    } else if (e.key === "Backspace" && input === "" && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  const remove = (skill) => onChange(value.filter((s) => s !== skill));

  return (
    <div
      className="skills-input-wrapper"
      onClick={() => document.getElementById("skills-text-input")?.focus()}
    >
      {value.map((skill) => (
        <span key={skill} className="skill-chip">
          {skill}
          <button type="button" onClick={() => remove(skill)}>×</button>
        </span>
      ))}
      <input
        id="skills-text-input"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKey}
        onBlur={() => input.trim() && add(input)}
        placeholder={value.length === 0 ? placeholder : ""}
        style={{ width: input.length > 0 ? `${Math.max(80, input.length * 9)}px` : "80px" }}
      />
    </div>
  );
}

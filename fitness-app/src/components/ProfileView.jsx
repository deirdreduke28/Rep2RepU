import { useState } from "react";
import { saveProfile, calcBMR, calcTDEE, calcGoalCalories, calcMacroTargets } from "../utils/storage";

const ACTIVITY_LABELS = {
  sedentary: "Sedentary (desk job, little exercise)",
  light: "Light (1–3 days/week)",
  moderate: "Moderate (3–5 days/week)",
  active: "Active (6–7 days/week)",
  very_active: "Very Active (2x/day training)",
};

const GOAL_LABELS = {
  weight_loss: "Lose Weight 🔥",
  muscle_gain: "Build Muscle 💪",
  general_fitness: "General Fitness ⚡",
};

export default function ProfileView({ profile, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ ...profile });
  const [saved, setSaved] = useState(false);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = () => {
    saveProfile(form);
    onUpdate(form);
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const bmr = calcBMR(profile);
  const tdee = calcTDEE(profile);
  const goalCals = calcGoalCalories(profile);
  const macros = calcMacroTargets(profile);

  return (
    <div>
      <div className="section-header">
        <div className="section-title">Profile</div>
        <button className="btn btn-secondary btn-sm" onClick={() => setEditing(!editing)}>
          {editing ? "Cancel" : "Edit"}
        </button>
      </div>

      {!editing ? (
        <>
          {/* Info card */}
          <div className="card">
            <div style={{ display: "flex", gap: 16, alignItems: "center", marginBottom: 16 }}>
              <div className="avatar" style={{ width: 56, height: 56, fontSize: 22 }}>
                {(profile.name || "U").charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: 18, fontWeight: 800 }}>{profile.name || "User"}</div>
                <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                  {profile.age ? `${profile.age} yrs` : ""}{profile.age && profile.gender ? " · " : ""}{profile.gender || ""}
                </div>
              </div>
            </div>
            <div className="stat-row">
              <span className="stat-label">Height</span>
              <span className="stat-value">{profile.heightCm || "—"} cm</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Weight</span>
              <span className="stat-value">{profile.weightKg || "—"} kg</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Goal</span>
              <span className="stat-value">{GOAL_LABELS[profile.goal] || "—"}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Experience</span>
              <span className="stat-value" style={{ textTransform: "capitalize" }}>{profile.experience || "—"}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Equipment</span>
              <span className="stat-value" style={{ textTransform: "capitalize" }}>{profile.equipment || "—"}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Activity</span>
              <span className="stat-value" style={{ fontSize: 12 }}>{ACTIVITY_LABELS[profile.activityLevel] || "—"}</span>
            </div>
          </div>

          {/* Calculated targets */}
          <div className="card">
            <div className="card-title">Calculated Targets</div>
            <div className="stat-row">
              <span className="stat-label">BMR</span>
              <span className="stat-value">{bmr} kcal</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">TDEE (maintenance)</span>
              <span className="stat-value">{tdee} kcal</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Goal Calories</span>
              <span className="stat-value" style={{ color: "var(--primary)" }}>{goalCals} kcal</span>
            </div>
            <div className="divider" />
            <div className="stat-row">
              <span className="stat-label">Protein Target</span>
              <span className="stat-value" style={{ color: "var(--primary)" }}>{macros.protein}g</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Carbs Target</span>
              <span className="stat-value" style={{ color: "var(--warning)" }}>{macros.carbs}g</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Fat Target</span>
              <span className="stat-value" style={{ color: "var(--success)" }}>{macros.fat}g</span>
            </div>
          </div>

          {/* API Key */}
          <div className="card">
            <div className="card-title">AI Photo Analysis</div>
            <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 8 }}>
              Add your Anthropic API key to enable AI-powered food photo calorie estimation.
            </div>
            <div style={{ fontSize: 13 }}>
              Status: {profile.apiKey
                ? <span style={{ color: "var(--success)" }}>✅ API key saved</span>
                : <span style={{ color: "var(--text-dim)" }}>Not configured</span>
              }
            </div>
            <button className="btn btn-secondary btn-sm" style={{ marginTop: 10 }} onClick={() => setEditing(true)}>
              {profile.apiKey ? "Update Key" : "Add API Key"}
            </button>
          </div>
        </>
      ) : (
        /* Edit form */
        <div className="card">
          <div className="card-title">Edit Profile</div>
          <div className="form-row">
            <label className="input-label">Name</label>
            <input className="input" value={form.name} onChange={e => set("name", e.target.value)} placeholder="Your name" />
          </div>
          <div className="form-grid-2">
            <div className="form-row">
              <label className="input-label">Age</label>
              <input className="input" type="number" value={form.age} onChange={e => set("age", e.target.value)} placeholder="25" />
            </div>
            <div className="form-row">
              <label className="input-label">Gender</label>
              <select className="input" value={form.gender} onChange={e => set("gender", e.target.value)}>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
          <div className="form-grid-2">
            <div className="form-row">
              <label className="input-label">Height (cm)</label>
              <input className="input" type="number" value={form.heightCm} onChange={e => set("heightCm", e.target.value)} placeholder="175" />
            </div>
            <div className="form-row">
              <label className="input-label">Weight (kg)</label>
              <input className="input" type="number" value={form.weightKg} onChange={e => set("weightKg", e.target.value)} placeholder="75" />
            </div>
          </div>
          <div className="form-row">
            <label className="input-label">Goal</label>
            <select className="input" value={form.goal} onChange={e => set("goal", e.target.value)}>
              <option value="weight_loss">Lose Weight</option>
              <option value="muscle_gain">Build Muscle</option>
              <option value="general_fitness">General Fitness</option>
            </select>
          </div>
          <div className="form-row">
            <label className="input-label">Activity Level</label>
            <select className="input" value={form.activityLevel} onChange={e => set("activityLevel", e.target.value)}>
              {Object.entries(ACTIVITY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <div className="form-row">
            <label className="input-label">Experience</label>
            <div className="chips">
              {["beginner","intermediate","advanced"].map(e => (
                <div key={e} className={`chip ${form.experience === e ? "selected" : ""}`} onClick={() => set("experience", e)}>
                  {e.charAt(0).toUpperCase() + e.slice(1)}
                </div>
              ))}
            </div>
          </div>
          <div className="form-row">
            <label className="input-label">Equipment</label>
            <div className="chips">
              <div className={`chip ${form.equipment === "gym" ? "selected" : ""}`} onClick={() => set("equipment", "gym")}>🏋️ Gym</div>
              <div className={`chip ${form.equipment === "home" ? "selected" : ""}`} onClick={() => set("equipment", "home")}>🏠 Home</div>
            </div>
          </div>
          <div className="form-row">
            <label className="input-label">Anthropic API Key (for AI photo analysis)</label>
            <input className="input" type="password" value={form.apiKey} onChange={e => set("apiKey", e.target.value)} placeholder="sk-ant-..." />
            <p style={{ fontSize: 11, color: "var(--text-dim)", marginTop: 4 }}>Stored locally only. Never sent anywhere except Anthropic's API.</p>
          </div>
          <button className="btn btn-success btn-full" onClick={handleSave}>
            {saved ? "✅ Saved!" : "Save Changes"}
          </button>
        </div>
      )}
    </div>
  );
}

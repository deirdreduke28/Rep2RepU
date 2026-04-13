import { useState } from "react";
import { saveProfile, calcGoalCalories, calcMacroTargets } from "../utils/storage";

const GOALS = [
  { value: "weight_loss", title: "Lose Weight", desc: "Calorie deficit + fat loss focus", icon: "🔥" },
  { value: "muscle_gain", title: "Build Muscle", desc: "Calorie surplus + strength training", icon: "💪" },
  { value: "general_fitness", title: "General Fitness", desc: "Balanced health & performance", icon: "⚡" },
];

const ACTIVITY = [
  { value: "sedentary", label: "Sedentary (desk job, little exercise)" },
  { value: "light", label: "Light (1–3 days/week exercise)" },
  { value: "moderate", label: "Moderate (3–5 days/week)" },
  { value: "active", label: "Active (6–7 days/week)" },
  { value: "very_active", label: "Very Active (2x/day training)" },
];

export default function Onboarding({ onDone }) {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState({
    name: "",
    age: "",
    gender: "male",
    heightCm: "",
    weightKg: "",
    goal: "general_fitness",
    experience: "beginner",
    equipment: "gym",
    activityLevel: "moderate",
    apiKey: "",
  });

  const set = (key, val) => setProfile(p => ({ ...p, [key]: val }));

  const finish = () => {
    saveProfile(profile);
    onDone(profile);
  };

  const STEPS = [
    // Step 0: Name + Gender + Age
    <div key={0}>
      <div className="onboarding-step">Step 1 of 4</div>
      <h2>Let's get to know you</h2>
      <p className="onboarding-desc">Basic info helps us personalize your plan.</p>
      <div className="form-row">
        <label className="input-label">Your Name</label>
        <input className="input" placeholder="First name" value={profile.name} onChange={e => set("name", e.target.value)} />
      </div>
      <div className="form-grid-2">
        <div className="form-row">
          <label className="input-label">Age</label>
          <input className="input" type="number" placeholder="25" value={profile.age} onChange={e => set("age", e.target.value)} />
        </div>
        <div className="form-row">
          <label className="input-label">Gender</label>
          <select className="input" value={profile.gender} onChange={e => set("gender", e.target.value)}>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>
      <div className="form-grid-2">
        <div className="form-row">
          <label className="input-label">Height (cm)</label>
          <input className="input" type="number" placeholder="175" value={profile.heightCm} onChange={e => set("heightCm", e.target.value)} />
        </div>
        <div className="form-row">
          <label className="input-label">Weight (kg)</label>
          <input className="input" type="number" placeholder="75" value={profile.weightKg} onChange={e => set("weightKg", e.target.value)} />
        </div>
      </div>
      <button className="btn btn-primary btn-full" onClick={() => setStep(1)}>Continue →</button>
    </div>,

    // Step 1: Goal
    <div key={1}>
      <div className="onboarding-step">Step 2 of 4</div>
      <h2>What's your goal?</h2>
      <p className="onboarding-desc">We'll tailor your calories and training program.</p>
      <div className="goal-options">
        {GOALS.map(g => (
          <div key={g.value} className={`goal-option ${profile.goal === g.value ? "selected" : ""}`} onClick={() => set("goal", g.value)}>
            <div style={{ fontSize: 24, marginBottom: 4 }}>{g.icon}</div>
            <div className="goal-option-title">{g.title}</div>
            <div className="goal-option-desc">{g.desc}</div>
          </div>
        ))}
      </div>
      <button className="btn btn-primary btn-full" onClick={() => setStep(2)}>Continue →</button>
    </div>,

    // Step 2: Activity + Experience
    <div key={2}>
      <div className="onboarding-step">Step 3 of 4</div>
      <h2>Activity & Experience</h2>
      <p className="onboarding-desc">This fine-tunes your calorie needs and workout intensity.</p>
      <div className="form-row">
        <label className="input-label">Activity Level</label>
        <select className="input" value={profile.activityLevel} onChange={e => set("activityLevel", e.target.value)}>
          {ACTIVITY.map(a => <option key={a.value} value={a.value}>{a.label}</option>)}
        </select>
      </div>
      <div className="form-row">
        <label className="input-label">Training Experience</label>
        <div className="chips">
          {["beginner","intermediate","advanced"].map(e => (
            <div key={e} className={`chip ${profile.experience === e ? "selected" : ""}`} onClick={() => set("experience", e)}>
              {e.charAt(0).toUpperCase() + e.slice(1)}
            </div>
          ))}
        </div>
      </div>
      <div className="form-row">
        <label className="input-label">Equipment Available</label>
        <div className="chips">
          {[{ value: "gym", label: "Gym" }, { value: "home", label: "Home" }].map(e => (
            <div key={e.value} className={`chip ${profile.equipment === e.value ? "selected" : ""}`} onClick={() => set("equipment", e.value)}>
              {e.label}
            </div>
          ))}
        </div>
      </div>
      <button className="btn btn-primary btn-full" onClick={() => setStep(3)}>Continue →</button>
    </div>,

    // Step 3: API Key (optional) + Summary
    <div key={3}>
      <div className="onboarding-step">Step 4 of 4</div>
      <h2>Almost done!</h2>
      <p className="onboarding-desc">Add your Anthropic API key to enable AI food photo analysis (optional).</p>
      <div className="form-row">
        <label className="input-label">Anthropic API Key (optional)</label>
        <input className="input" type="password" placeholder="sk-ant-..." value={profile.apiKey} onChange={e => set("apiKey", e.target.value)} />
        <p style={{ fontSize: 11, color: "var(--text-dim)", marginTop: 4 }}>Used only locally to analyze food photos. Never sent to our servers.</p>
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-title">Your estimated targets</div>
        <div className="stat-row">
          <span className="stat-label">Daily Calories</span>
          <span className="stat-value">{calcGoalCalories(profile)} kcal</span>
        </div>
        <div className="stat-row">
          <span className="stat-label">Protein</span>
          <span className="stat-value" style={{ color: "var(--primary)" }}>{calcMacroTargets(profile).protein}g</span>
        </div>
        <div className="stat-row">
          <span className="stat-label">Carbs</span>
          <span className="stat-value" style={{ color: "var(--warning)" }}>{calcMacroTargets(profile).carbs}g</span>
        </div>
        <div className="stat-row">
          <span className="stat-label">Fat</span>
          <span className="stat-value" style={{ color: "var(--success)" }}>{calcMacroTargets(profile).fat}g</span>
        </div>
      </div>
      <button className="btn btn-success btn-full" style={{ marginTop: 8 }} onClick={finish}>
        Start Tracking 🚀
      </button>
    </div>,
  ];

  return (
    <div className="onboarding">
      <div className="onboarding-logo">FitTrack</div>
      <div className="onboarding-sub">Your AI nutrition & fitness coach</div>
      {STEPS[step]}
      <div className="step-dots" style={{ marginTop: "auto", paddingTop: 24 }}>
        {[0,1,2,3].map(i => <div key={i} className={`step-dot ${step === i ? "active" : ""}`} />)}
      </div>
    </div>
  );
}

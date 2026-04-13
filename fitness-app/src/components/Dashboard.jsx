import { useMemo } from "react";
import { getFoodLog, getDayTotals, getTodayProgress, calcMacroTargets, addProgressEntry, todayKey } from "../utils/storage";

function CalorieRing({ consumed, goal }) {
  const pct = Math.min(consumed / Math.max(goal, 1), 1);
  const r = 60;
  const circ = 2 * Math.PI * r;
  const dash = pct * circ;
  const color = pct > 1 ? "#ff4444" : pct > 0.9 ? "#ff9100" : "#7c6ff7";

  return (
    <div className="calorie-ring-wrap">
      <div style={{ position: "relative", width: 160, height: 160 }}>
        <svg className="ring-svg" width="160" height="160" viewBox="0 0 160 160">
          <circle cx="80" cy="80" r={r} fill="none" stroke="var(--surface)" strokeWidth="14" />
          <circle
            cx="80" cy="80" r={r} fill="none"
            stroke={color} strokeWidth="14"
            strokeDasharray={`${dash} ${circ}`}
            strokeLinecap="round"
            transform="rotate(-90 80 80)"
            style={{ transition: "stroke-dasharray 0.5s ease" }}
          />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontSize: 26, fontWeight: 900, lineHeight: 1 }}>{consumed}</div>
          <div style={{ fontSize: 11, color: "var(--text-muted)" }}>of {goal} kcal</div>
          <div style={{ fontSize: 10, color: goal - consumed > 0 ? "var(--success)" : "var(--danger)", marginTop: 2 }}>
            {goal - consumed > 0 ? `${goal - consumed} left` : `${consumed - goal} over`}
          </div>
        </div>
      </div>
    </div>
  );
}

function MacroBar({ label, value, target, color }) {
  const pct = Math.min((value / Math.max(target, 1)) * 100, 100);
  return (
    <div className="macro-bar-item">
      <div className="macro-bar-label">{label}</div>
      <div className="macro-bar-value" style={{ color }}>{value}g</div>
      <div className="macro-bar-sub">/ {target}g</div>
      <div className="progress-bar-wrap">
        <div className="progress-bar-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

function WaterTracker({ glasses, onChange }) {
  const GOAL = 8;
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <span style={{ fontSize: 13, color: "var(--text-muted)" }}>Water Intake</span>
        <span style={{ fontSize: 13, fontWeight: 700, color: "var(--secondary)" }}>{glasses} / {GOAL} glasses</span>
      </div>
      <div className="water-circles">
        {Array.from({ length: GOAL }).map((_, i) => (
          <div
            key={i}
            className={`water-glass ${i < glasses ? "filled" : ""}`}
            onClick={() => onChange(i < glasses ? i : i + 1)}
            title={`${i + 1} glass${i + 1 > 1 ? "es" : ""}`}
          >
            💧
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Dashboard({ profile, onNav }) {
  const targets = useMemo(() => calcMacroTargets(profile), [profile]);
  const log = useMemo(() => getFoodLog(new Date()), []);
  const totals = useMemo(() => getDayTotals(log), [log]);
  const todayProgress = getTodayProgress();
  const glasses = todayProgress.water || 0;

  const handleWater = (val) => {
    addProgressEntry({ date: todayKey(), water: val });
    // force re-render via page reload of component—parent handles state
    window.dispatchEvent(new Event("fittrack:update"));
  };

  const days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const today = new Date();

  return (
    <div>
      <div className="page-header">
        <div>
          <div style={{ fontSize: 22, fontWeight: 900 }}>
            Hey{profile.name ? `, ${profile.name}` : ""}! 👋
          </div>
          <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
            {today.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </div>
        </div>
        <div className="avatar">{(profile.name || "U").charAt(0).toUpperCase()}</div>
      </div>

      {/* Calorie overview */}
      <div className="card">
        <div className="card-title">Today's Calories</div>
        <CalorieRing consumed={totals.calories} goal={targets.calories} />
        <div className="macro-bars">
          <MacroBar label="Protein" value={totals.protein} target={targets.protein} color="var(--primary)" />
          <MacroBar label="Carbs" value={totals.carbs} target={targets.carbs} color="var(--warning)" />
          <MacroBar label="Fat" value={totals.fat} target={targets.fat} color="var(--success)" />
        </div>
      </div>

      {/* Water */}
      <div className="card">
        <WaterTracker glasses={glasses} onChange={handleWater} />
      </div>

      {/* Quick actions */}
      <div className="card">
        <div className="card-title">Quick Actions</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <button className="btn btn-secondary btn-full" onClick={() => onNav("food")}>🍎 Log Food</button>
          <button className="btn btn-secondary btn-full" onClick={() => onNav("workout")}>🏋️ Workouts</button>
          <button className="btn btn-secondary btn-full" onClick={() => onNav("progress")}>📊 Progress</button>
          <button className="btn btn-secondary btn-full" onClick={() => onNav("profile")}>⚙️ Profile</button>
        </div>
      </div>

      {/* Today's macros detail */}
      <div className="card">
        <div className="card-title">Meal Summary</div>
        {["breakfast","lunch","dinner","snacks"].map(meal => {
          const entries = log.meals[meal];
          const mealCals = entries.reduce((s, e) => s + (e.calories || 0), 0);
          return (
            <div key={meal} className="stat-row">
              <span className="stat-label" style={{ textTransform: "capitalize" }}>{meal}</span>
              <span className="stat-value" style={{ fontSize: 13 }}>{mealCals} kcal</span>
            </div>
          );
        })}
      </div>

      {/* Weight */}
      {todayProgress.weight && (
        <div className="card">
          <div className="card-title">Today's Weight</div>
          <div style={{ fontSize: 28, fontWeight: 900 }}>{todayProgress.weight} <span style={{ fontSize: 14, color: "var(--text-muted)" }}>kg</span></div>
        </div>
      )}
    </div>
  );
}

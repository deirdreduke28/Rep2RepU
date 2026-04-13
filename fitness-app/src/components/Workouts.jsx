import { useState, useMemo } from "react";
import { generateProgram, getExercise } from "../data/workouts";
import { getStoredProgram, saveProgram, getWorkoutLog, saveWorkoutLog, dateKey } from "../utils/storage";

function ExerciseDetail({ ex, index }) {
  const info = getExercise(ex.key);
  return (
    <div className="exercise-row">
      <div className="exercise-num">{index + 1}</div>
      <div style={{ flex: 1 }}>
        <div className="exercise-name">{info.name}</div>
        <div className="exercise-details">
          {ex.sets} sets × {ex.reps}
          {ex.rest ? ` · ${ex.rest}s rest` : ""}
          {ex.note ? ` · ${ex.note}` : ""}
        </div>
      </div>
      <div className="exercise-muscle">{info.muscle}</div>
    </div>
  );
}

function WorkoutDayModal({ day, weekNum, onClose, onComplete }) {
  const [completed, setCompleted] = useState(false);
  const dateStr = `Week ${weekNum} · ${day.label}`;

  const handleComplete = () => {
    setCompleted(true);
    onComplete(weekNum, day.dayNum);
    setTimeout(onClose, 1000);
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-sheet">
        <div className="modal-handle" />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
          <div>
            <div className="modal-title">{day.workout?.name || day.label}</div>
            <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{dateStr}</div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <div className="divider" />
        {day.workout?.exercises.map((ex, i) => (
          <ExerciseDetail key={i} ex={ex} index={i} />
        ))}
        <div style={{ marginTop: 20 }}>
          {completed ? (
            <div style={{ textAlign: "center", color: "var(--success)", fontSize: 18, fontWeight: 700 }}>✅ Workout Logged!</div>
          ) : (
            <button className="btn btn-success btn-full" onClick={handleComplete}>
              ✅ Mark as Complete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ProgramSetup({ profile, onGenerate }) {
  const [goal, setGoal] = useState(profile.goal || "general_fitness");
  const [experience, setExperience] = useState(profile.experience || "beginner");
  const [equipment, setEquipment] = useState(profile.equipment || "gym");

  const GOALS = [
    { value: "muscle_gain", label: "Build Muscle 💪" },
    { value: "weight_loss", label: "Lose Weight 🔥" },
    { value: "general_fitness", label: "General Fitness ⚡" },
  ];

  return (
    <div className="card">
      <div className="card-title">Generate Your 8-Week Program</div>
      <div className="form-row">
        <label className="input-label">Primary Goal</label>
        <div className="chips">
          {GOALS.map(g => (
            <div key={g.value} className={`chip ${goal === g.value ? "selected" : ""}`} onClick={() => setGoal(g.value)}>
              {g.label}
            </div>
          ))}
        </div>
      </div>
      <div className="form-row">
        <label className="input-label">Experience Level</label>
        <div className="chips">
          {["beginner","intermediate","advanced"].map(e => (
            <div key={e} className={`chip ${experience === e ? "selected" : ""}`} onClick={() => setExperience(e)}>
              {e.charAt(0).toUpperCase() + e.slice(1)}
            </div>
          ))}
        </div>
      </div>
      <div className="form-row">
        <label className="input-label">Equipment</label>
        <div className="chips">
          <div className={`chip ${equipment === "gym" ? "selected" : ""}`} onClick={() => setEquipment("gym")}>🏋️ Gym</div>
          <div className={`chip ${equipment === "home" ? "selected" : ""}`} onClick={() => setEquipment("home")}>🏠 Home</div>
        </div>
      </div>
      <button className="btn btn-primary btn-full" onClick={() => onGenerate({ goal, experience, equipment })}>
        Generate 8-Week Program →
      </button>
    </div>
  );
}

export default function Workouts({ profile }) {
  const [program, setProgram] = useState(() => getStoredProgram());
  const [selectedDay, setSelectedDay] = useState(null);
  const [completedDays, setCompletedDays] = useState(() => {
    try { return JSON.parse(localStorage.getItem("fittrack_completed_days") || "{}"); }
    catch { return {}; }
  });
  const [activeWeek, setActiveWeek] = useState(1);

  const handleGenerate = (opts) => {
    const p = generateProgram(opts);
    setProgram(p);
    saveProgram(p);
  };

  const handleComplete = (weekNum, dayNum) => {
    const key = `w${weekNum}d${dayNum}`;
    const updated = { ...completedDays, [key]: true };
    setCompletedDays(updated);
    localStorage.setItem("fittrack_completed_days", JSON.stringify(updated));
  };

  const isDone = (weekNum, dayNum) => completedDays[`w${weekNum}d${dayNum}`];

  if (!program) {
    return (
      <div>
        <div className="section-header">
          <div className="section-title">Workout Program</div>
        </div>
        <div style={{ textAlign: "center", padding: "24px 0 16px" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🏋️</div>
          <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>No program yet</div>
          <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 24 }}>
            Generate a personalized 8-week training plan based on your goals.
          </div>
        </div>
        <ProgramSetup profile={profile} onGenerate={handleGenerate} />
      </div>
    );
  }

  const week = program.weeks.find(w => w.weekNum === activeWeek);

  // Stats
  const totalDone = Object.keys(completedDays).length;
  const totalWorkoutDays = program.weeks.flatMap(w => w.days).filter(d => !d.isRest).length;

  return (
    <div>
      <div className="section-header">
        <div className="section-title">My Program</div>
        <button className="btn btn-ghost btn-sm" onClick={() => setProgram(null)}>↺ New</button>
      </div>

      {/* Program header */}
      <div className="card" style={{ background: "linear-gradient(135deg, rgba(124,111,247,0.15), rgba(0,210,255,0.1))" }}>
        <div style={{ fontSize: 15, fontWeight: 800, marginBottom: 4 }}>{program.name}</div>
        <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 12 }}>{program.description}</div>
        <div style={{ display: "flex", gap: 16 }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 22, fontWeight: 900 }}>8</div>
            <div style={{ fontSize: 10, color: "var(--text-muted)" }}>WEEKS</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 22, fontWeight: 900 }}>{program.daysPerWeek}</div>
            <div style={{ fontSize: 10, color: "var(--text-muted)" }}>DAYS/WK</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 22, fontWeight: 900 }}>{totalDone}</div>
            <div style={{ fontSize: 10, color: "var(--text-muted)" }}>DONE</div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 10, color: "var(--text-muted)", marginBottom: 4 }}>PROGRESS</div>
            <div className="progress-bar-wrap" style={{ height: 8 }}>
              <div className="progress-bar-fill" style={{ width: `${(totalDone / totalWorkoutDays) * 100}%`, background: "var(--primary)" }} />
            </div>
            <div style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 2 }}>
              {Math.round((totalDone / totalWorkoutDays) * 100)}%
            </div>
          </div>
        </div>
      </div>

      {/* Week tabs */}
      <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 4, marginBottom: 12 }}>
        {program.weeks.map(w => (
          <button
            key={w.weekNum}
            className={`btn btn-sm ${activeWeek === w.weekNum ? "btn-primary" : "btn-secondary"}`}
            style={{ flexShrink: 0 }}
            onClick={() => setActiveWeek(w.weekNum)}
          >
            W{w.weekNum}
          </button>
        ))}
      </div>

      {/* Active week */}
      {week && (
        <div>
          <div className="card">
            <div style={{ fontSize: 15, fontWeight: 800, marginBottom: 4 }}>Week {week.weekNum}</div>
            <div style={{ fontSize: 12, color: "var(--text-muted)", fontStyle: "italic", marginBottom: 12 }}>{week.note}</div>
            <div className="workout-day-grid">
              {week.days.map(day => {
                const done = isDone(week.weekNum, day.dayNum);
                return (
                  <div
                    key={day.dayNum}
                    className={`workout-day-chip ${day.isRest ? "rest-day" : done ? "done" : "active-day"}`}
                    onClick={() => !day.isRest && setSelectedDay(day)}
                    title={day.label}
                  >
                    {done ? "✓" : day.isRest ? "—" : day.label.slice(0, 4)}
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 4 }}>
              <span style={{ fontSize: 10, color: "var(--text-dim)" }}>Mon–Sun</span>
            </div>
          </div>

          {/* Day list */}
          {week.days.filter(d => !d.isRest).map(day => (
            <div key={day.dayNum} className="card" style={{ cursor: "pointer" }} onClick={() => setSelectedDay(day)}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontWeight: 700, marginBottom: 2 }}>
                    {isDone(week.weekNum, day.dayNum) && "✅ "}{day.label}
                    {isDone(week.weekNum, day.dayNum) && <span style={{ marginLeft: 8 }} className="badge badge-success">Done</span>}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                    {day.workout?.exercises.length} exercises
                  </div>
                </div>
                <span style={{ color: "var(--text-muted)" }}>›</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedDay && (
        <WorkoutDayModal
          day={selectedDay}
          weekNum={activeWeek}
          onClose={() => setSelectedDay(null)}
          onComplete={handleComplete}
        />
      )}
    </div>
  );
}

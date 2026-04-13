import { useState, useEffect, useRef } from "react";
import { getProgressLog, addProgressEntry, todayKey, getFoodLog, getDayTotals } from "../utils/storage";
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, Title, Tooltip, Legend, Filler
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: "#1a1a26",
      borderColor: "#2a2a40",
      borderWidth: 1,
      titleColor: "#e8e8f0",
      bodyColor: "#8888aa",
    },
  },
  scales: {
    x: {
      ticks: { color: "#555577", font: { size: 10 } },
      grid: { color: "rgba(255,255,255,0.04)" },
    },
    y: {
      ticks: { color: "#555577", font: { size: 10 } },
      grid: { color: "rgba(255,255,255,0.04)" },
    },
  },
};

function WeightModal({ onClose, onSave }) {
  const [weight, setWeight] = useState("");
  const [notes, setNotes] = useState("");
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-sheet">
        <div className="modal-handle" />
        <div className="modal-title">Log Today's Weight</div>
        <div className="form-row">
          <label className="input-label">Weight (kg)</label>
          <input className="input" type="number" step="0.1" placeholder="75.0" value={weight} onChange={e => setWeight(e.target.value)} autoFocus />
        </div>
        <div className="form-row">
          <label className="input-label">Notes (optional)</label>
          <input className="input" placeholder="Feeling good today..." value={notes} onChange={e => setNotes(e.target.value)} />
        </div>
        <button
          className="btn btn-primary btn-full"
          disabled={!weight}
          onClick={() => { onSave(parseFloat(weight), notes); onClose(); }}
        >
          Save
        </button>
      </div>
    </div>
  );
}

export default function Progress() {
  const [log, setLog] = useState(() => getProgressLog());
  const [showWeightModal, setShowWeightModal] = useState(false);
  const [range, setRange] = useState(14); // days to show

  const today = todayKey();
  const todayEntry = log.find(e => e.date === today) || {};

  const handleSaveWeight = (weight, notes) => {
    const updated = addProgressEntry({ date: today, weight, notes, water: todayEntry.water || 0 });
    setLog([...updated]);
  };

  // Build last N days of data
  const days = Array.from({ length: range }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (range - 1 - i));
    return d.toISOString().split("T")[0];
  });

  const weightData = days.map(d => {
    const entry = log.find(e => e.date === d);
    return entry?.weight || null;
  });

  const calorieData = days.map(d => {
    const foodLog = getFoodLog(new Date(d + "T12:00:00"));
    return getDayTotals(foodLog).calories;
  });

  const waterData = days.map(d => {
    const entry = log.find(e => e.date === d);
    return entry?.water || 0;
  });

  const labels = days.map(d => {
    const [, m, dd] = d.split("-");
    return `${parseInt(m)}/${parseInt(dd)}`;
  });

  // Stats
  const weightEntries = log.filter(e => e.weight).slice(-range);
  const latestWeight = weightEntries.at(-1)?.weight;
  const firstWeight = weightEntries.at(0)?.weight;
  const weightChange = latestWeight && firstWeight ? +(latestWeight - firstWeight).toFixed(1) : null;

  const avgCalories = calorieData.filter(Boolean).length
    ? Math.round(calorieData.filter(Boolean).reduce((a, b) => a + b, 0) / calorieData.filter(Boolean).length)
    : 0;

  const avgWater = waterData.length
    ? +(waterData.reduce((a, b) => a + b, 0) / waterData.length).toFixed(1)
    : 0;

  return (
    <div>
      <div className="section-header">
        <div className="section-title">Progress</div>
        <div className="chips" style={{ margin: 0 }}>
          {[7, 14, 30].map(r => (
            <div key={r} className={`chip ${range === r ? "selected" : ""}`} onClick={() => setRange(r)} style={{ padding: "3px 10px" }}>
              {r}d
            </div>
          ))}
        </div>
      </div>

      {/* Summary stats */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 12 }}>
        <div className="card" style={{ padding: 12, textAlign: "center", marginBottom: 0 }}>
          <div style={{ fontSize: 20, fontWeight: 900 }}>{latestWeight || "—"}</div>
          <div style={{ fontSize: 10, color: "var(--text-muted)" }}>kg now</div>
          {weightChange !== null && (
            <div style={{ fontSize: 11, color: weightChange < 0 ? "var(--success)" : weightChange > 0 ? "var(--danger)" : "var(--text-muted)" }}>
              {weightChange > 0 ? "+" : ""}{weightChange}kg
            </div>
          )}
        </div>
        <div className="card" style={{ padding: 12, textAlign: "center", marginBottom: 0 }}>
          <div style={{ fontSize: 20, fontWeight: 900 }}>{avgCalories}</div>
          <div style={{ fontSize: 10, color: "var(--text-muted)" }}>avg kcal/day</div>
        </div>
        <div className="card" style={{ padding: 12, textAlign: "center", marginBottom: 0 }}>
          <div style={{ fontSize: 20, fontWeight: 900 }}>{avgWater}</div>
          <div style={{ fontSize: 10, color: "var(--text-muted)" }}>avg glasses/day</div>
        </div>
      </div>

      {/* Weight chart */}
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <div className="card-title" style={{ marginBottom: 0 }}>Weight (kg)</div>
          <button className="btn btn-primary btn-sm" onClick={() => setShowWeightModal(true)}>+ Log</button>
        </div>
        <div className="chart-wrap">
          <Line
            data={{
              labels,
              datasets: [{
                data: weightData,
                borderColor: "#7c6ff7",
                backgroundColor: "rgba(124,111,247,0.1)",
                tension: 0.4,
                fill: true,
                pointBackgroundColor: "#7c6ff7",
                pointRadius: 4,
                spanGaps: true,
              }],
            }}
            options={{ ...chartDefaults, scales: { ...chartDefaults.scales, y: { ...chartDefaults.scales.y, beginAtZero: false } } }}
          />
        </div>
      </div>

      {/* Calories chart */}
      <div className="card">
        <div className="card-title">Daily Calories</div>
        <div className="chart-wrap">
          <Bar
            data={{
              labels,
              datasets: [{
                data: calorieData,
                backgroundColor: calorieData.map(v => v > 0 ? "rgba(124,111,247,0.6)" : "rgba(255,255,255,0.05)"),
                borderRadius: 4,
              }],
            }}
            options={chartDefaults}
          />
        </div>
      </div>

      {/* Water chart */}
      <div className="card">
        <div className="card-title">Water Intake (glasses)</div>
        <div className="chart-wrap">
          <Bar
            data={{
              labels,
              datasets: [{
                data: waterData,
                backgroundColor: "rgba(0,210,255,0.5)",
                borderRadius: 4,
              }],
            }}
            options={chartDefaults}
          />
        </div>
      </div>

      {/* Log table */}
      <div className="card">
        <div className="card-title">Recent Entries</div>
        {log.length === 0 ? (
          <div className="empty-state">No data yet. Start logging!</div>
        ) : (
          [...log].reverse().slice(0, 14).map(entry => (
            <div key={entry.date} className="stat-row">
              <span className="stat-label">{entry.date}</span>
              <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                {entry.weight ? `${entry.weight}kg` : "—"} · {entry.water || 0}💧
              </span>
            </div>
          ))
        )}
      </div>

      {showWeightModal && (
        <WeightModal onClose={() => setShowWeightModal(false)} onSave={handleSaveWeight} />
      )}
    </div>
  );
}

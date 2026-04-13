import { useState, useRef, useEffect, useCallback } from "react";
import { searchFoods, calcNutrition, COMMON_UNITS } from "../data/foods";
import { getFoodLog, addFoodEntry, removeFoodEntry, getDayTotals, calcMacroTargets, saveFoodLog } from "../utils/storage";

const MEALS = ["breakfast", "lunch", "dinner", "snacks"];
const MEAL_ICONS = { breakfast: "🌅", lunch: "☀️", dinner: "🌙", snacks: "🍿" };

// ── Voice Input ──────────────────────────────────────────────
function useVoice(onResult) {
  const [listening, setListening] = useState(false);
  const recRef = useRef(null);

  const start = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { alert("Voice input not supported in this browser. Try Chrome."); return; }
    const rec = new SpeechRecognition();
    rec.lang = "en-US";
    rec.continuous = false;
    rec.interimResults = false;
    rec.onresult = e => {
      const text = e.results[0][0].transcript;
      onResult(text);
      setListening(false);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recRef.current = rec;
    rec.start();
    setListening(true);
  }, [onResult]);

  const stop = useCallback(() => {
    recRef.current?.stop();
    setListening(false);
  }, []);

  return { listening, start, stop };
}

// Parse voice text into food search query
// e.g. "add 150 grams chicken breast" → { query: "chicken breast", amount: 150, unit: "g" }
function parseVoiceFood(text) {
  const t = text.toLowerCase();
  const amountMatch = t.match(/(\d+(?:\.\d+)?)\s*(gram|grams|g|oz|ounce|ounces|cup|cups|tablespoon|teaspoon)/);
  let amount = 100, unit = "g";
  if (amountMatch) {
    amount = parseFloat(amountMatch[1]);
    const u = amountMatch[2];
    if (u.startsWith("oz") || u.startsWith("ounce")) { amount *= 28.35; unit = "g"; }
    else if (u.startsWith("cup")) { amount *= 240; unit = "g"; }
    else if (u.startsWith("tablespoon")) { amount *= 15; unit = "g"; }
    else if (u.startsWith("teaspoon")) { amount *= 5; unit = "g"; }
  }
  const query = t
    .replace(/^(add|log|i (ate|had|eat)|ate|had)\s*/i, "")
    .replace(/(\d+(?:\.\d+)?)\s*(gram|grams|g|oz|ounce|ounces|cup|cups|tablespoon|teaspoon)\s*(of\s*)?/i, "")
    .trim();
  return { query, amount };
}

// ── Photo Analysis via Claude API ───────────────────────────
async function analyzePhoto(base64Image, apiKey) {
  if (!apiKey) throw new Error("No API key. Add it in Profile settings.");
  const resp = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: "claude-opus-4-6",
      max_tokens: 512,
      messages: [{
        role: "user",
        content: [
          {
            type: "image",
            source: { type: "base64", media_type: "image/jpeg", data: base64Image },
          },
          {
            type: "text",
            text: `Analyze this food photo. Identify each food item, estimate its portion size (in grams), and estimate calories and macros.
Return a JSON array ONLY, no other text:
[
  {"name": "food name", "amountG": 150, "calories": 200, "protein": 20, "carbs": 15, "fat": 5}
]
Be specific with food names. Estimate realistically for the portion visible.`,
          },
        ],
      }],
    }),
  });
  if (!resp.ok) {
    const err = await resp.json().catch(() => ({}));
    throw new Error(err.error?.message || `API error ${resp.status}`);
  }
  const data = await resp.json();
  const text = data.content[0].text;
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (!jsonMatch) throw new Error("Could not parse AI response");
  return JSON.parse(jsonMatch[0]);
}

function imageToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ── Add Food Modal ───────────────────────────────────────────
function AddFoodModal({ meal, onAdd, onClose, apiKey, initialQuery = "" }) {
  const [tab, setTab] = useState("search"); // search | photo
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [amount, setAmount] = useState(100);
  const [unit, setUnit] = useState("g");
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [photoResults, setPhotoResults] = useState([]);
  const [error, setError] = useState("");
  const [voiceStatus, setVoiceStatus] = useState("");
  const fileRef = useRef();
  const cameraRef = useRef();

  useEffect(() => {
    if (initialQuery) {
      const res = searchFoods(initialQuery);
      setResults(res);
    }
  }, [initialQuery]);

  const handleSearch = (q) => {
    setQuery(q);
    setResults(q.length >= 2 ? searchFoods(q) : []);
    setSelected(null);
  };

  const handleVoiceResult = useCallback((text) => {
    setVoiceStatus(`Heard: "${text}"`);
    const { query: q, amount: a } = parseVoiceFood(text);
    setQuery(q);
    setAmount(Math.round(a));
    setResults(searchFoods(q));
    setTimeout(() => setVoiceStatus(""), 3000);
  }, []);

  const voice = useVoice(handleVoiceResult);

  const selectFood = (food) => {
    setSelected(food);
    setResults([]);
    setQuery(food.name);
  };

  const getAmountInGrams = () => {
    const unitDef = COMMON_UNITS.find(u => u.value === unit);
    return amount * (unitDef?.multiplier || 1);
  };

  const addSelected = () => {
    if (!selected) return;
    const grams = getAmountInGrams();
    const nutrition = calcNutrition(selected, grams);
    onAdd({ ...nutrition, name: `${selected.name} (${amount}${unit})`, foodId: selected.id });
  };

  const handlePhotoSelect = async (file) => {
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setPhotoResults([]);
    setError("");
  };

  const analyzePhotoClick = async () => {
    if (!photoFile) return;
    setAnalyzing(true);
    setError("");
    try {
      const b64 = await imageToBase64(photoFile);
      const items = await analyzePhoto(b64, apiKey);
      setPhotoResults(items);
    } catch (e) {
      setError(e.message);
    } finally {
      setAnalyzing(false);
    }
  };

  const addPhotoItem = (item) => {
    onAdd({
      name: `${item.name} (~${item.amountG}g)`,
      calories: item.calories,
      protein: item.protein,
      carbs: item.carbs,
      fat: item.fat,
      fromPhoto: true,
    });
  };

  const addAllPhotoItems = () => {
    photoResults.forEach(item => addPhotoItem(item));
  };

  const nutrition = selected ? calcNutrition(selected, getAmountInGrams()) : null;

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-sheet">
        <div className="modal-handle" />
        <div className="modal-title">
          {MEAL_ICONS[meal]} Add to {meal.charAt(0).toUpperCase() + meal.slice(1)}
        </div>

        {/* Tabs */}
        <div className="chips" style={{ marginBottom: 16 }}>
          <div className={`chip ${tab === "search" ? "selected" : ""}`} onClick={() => setTab("search")}>🔍 Search</div>
          <div className={`chip ${tab === "photo" ? "selected" : ""}`} onClick={() => setTab("photo")}>📸 Photo</div>
        </div>

        {/* Search Tab */}
        {tab === "search" && (
          <div>
            <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
              <div className="search-wrap" style={{ flex: 1 }}>
                <input
                  className="input"
                  placeholder="Search food..."
                  value={query}
                  onChange={e => handleSearch(e.target.value)}
                  autoFocus
                />
                {results.length > 0 && (
                  <div className="search-dropdown">
                    {results.map(f => (
                      <div key={f.id} className="search-item" onClick={() => selectFood(f)}>
                        <span>{f.name}</span>
                        <span className="search-item-cal">{f.calories} kcal/100g</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <button
                className={`voice-btn ${voice.listening ? "listening" : ""}`}
                onClick={voice.listening ? voice.stop : voice.start}
                title="Voice input"
              >
                🎤
              </button>
            </div>

            {voiceStatus && <div style={{ fontSize: 12, color: "var(--secondary)", marginBottom: 8 }}>{voiceStatus}</div>}

            {selected && (
              <div>
                <div className="form-grid-2" style={{ marginBottom: 12 }}>
                  <div>
                    <label className="input-label">Amount</label>
                    <input className="input" type="number" value={amount} min={1} onChange={e => setAmount(+e.target.value)} />
                  </div>
                  <div>
                    <label className="input-label">Unit</label>
                    <select className="input" value={unit} onChange={e => setUnit(e.target.value)}>
                      {COMMON_UNITS.map(u => <option key={u.value} value={u.value}>{u.label}</option>)}
                    </select>
                  </div>
                </div>
                {nutrition && (
                  <div className="card" style={{ marginBottom: 12, padding: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-around", textAlign: "center" }}>
                      <div><div style={{ fontSize: 20, fontWeight: 900 }}>{nutrition.calories}</div><div style={{ fontSize: 10, color: "var(--text-muted)" }}>kcal</div></div>
                      <div><div style={{ fontSize: 18, fontWeight: 700, color: "var(--primary)" }}>{nutrition.protein}g</div><div style={{ fontSize: 10, color: "var(--text-muted)" }}>protein</div></div>
                      <div><div style={{ fontSize: 18, fontWeight: 700, color: "var(--warning)" }}>{nutrition.carbs}g</div><div style={{ fontSize: 10, color: "var(--text-muted)" }}>carbs</div></div>
                      <div><div style={{ fontSize: 18, fontWeight: 700, color: "var(--success)" }}>{nutrition.fat}g</div><div style={{ fontSize: 10, color: "var(--text-muted)" }}>fat</div></div>
                    </div>
                  </div>
                )}
                <button className="btn btn-primary btn-full" onClick={addSelected}>+ Add to {meal}</button>
              </div>
            )}
          </div>
        )}

        {/* Photo Tab */}
        {tab === "photo" && (
          <div>
            {!photoPreview ? (
              <div>
                <div className="photo-drop" onClick={() => fileRef.current?.click()}>
                  <svg width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Tap to upload a photo or take a picture
                </div>
                <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={e => e.target.files[0] && handlePhotoSelect(e.target.files[0])} />
                <input ref={cameraRef} type="file" accept="image/*" capture="environment" style={{ display: "none" }} onChange={e => e.target.files[0] && handlePhotoSelect(e.target.files[0])} />
                <button className="btn btn-secondary btn-full" style={{ marginTop: 8 }} onClick={() => cameraRef.current?.click()}>
                  📷 Take Photo with Camera
                </button>
                {!apiKey && (
                  <div style={{ marginTop: 12, padding: 10, background: "rgba(255,145,0,0.1)", borderRadius: 8, fontSize: 12, color: "var(--warning)" }}>
                    ⚠️ Add your Anthropic API key in Profile to enable AI photo analysis.
                  </div>
                )}
              </div>
            ) : (
              <div>
                <img src={photoPreview} alt="Food" className="photo-preview" />
                <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => { setPhotoFile(null); setPhotoPreview(null); setPhotoResults([]); }}>
                    ✕ Remove
                  </button>
                  <button className="btn btn-primary" style={{ flex: 1 }} onClick={analyzePhotoClick} disabled={analyzing || !apiKey}>
                    {analyzing ? <span className="loading-dots">Analyzing</span> : "🤖 Analyze with AI"}
                  </button>
                </div>
                {error && <div style={{ color: "var(--danger)", fontSize: 12, marginBottom: 8 }}>{error}</div>}
                {photoResults.length > 0 && (
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>AI detected {photoResults.length} item{photoResults.length > 1 ? "s" : ""}:</div>
                    {photoResults.map((item, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 600 }}>{item.name}</div>
                          <div style={{ fontSize: 11, color: "var(--text-muted)" }}>~{item.amountG}g · {item.calories} kcal · P:{item.protein}g C:{item.carbs}g F:{item.fat}g</div>
                        </div>
                        <button className="btn btn-sm btn-primary" onClick={() => addPhotoItem(item)}>+Add</button>
                      </div>
                    ))}
                    <button className="btn btn-success btn-full" style={{ marginTop: 12 }} onClick={addAllPhotoItems}>
                      + Add All Items
                    </button>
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

// ── Main Food Log View ───────────────────────────────────────
export default function FoodLog({ profile }) {
  const [date, setDate] = useState(new Date());
  const [log, setLog] = useState(() => getFoodLog(new Date()));
  const [addingTo, setAddingTo] = useState(null); // meal name
  const [toast, setToast] = useState("");

  const targets = calcMacroTargets(profile);
  const totals = getDayTotals(log);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const changeDate = (delta) => {
    const d = new Date(date);
    d.setDate(d.getDate() + delta);
    setDate(d);
    setLog(getFoodLog(d));
  };

  const handleAdd = (meal, entry) => {
    const updated = addFoodEntry(date, meal, entry);
    setLog({ ...updated });
    setAddingTo(null);
    showToast(`Added ${entry.name} (${entry.calories} kcal)`);
  };

  const handleRemove = (meal, id) => {
    const updated = removeFoodEntry(date, meal, id);
    setLog({ ...updated });
  };

  const isToday = date.toDateString() === new Date().toDateString();

  return (
    <div>
      {/* Date nav */}
      <div className="page-header">
        <div className="section-title">Food Log</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => changeDate(-1)}>‹</button>
          <span style={{ fontSize: 13, color: "var(--text-muted)", minWidth: 80, textAlign: "center" }}>
            {isToday ? "Today" : date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          </span>
          <button className="btn btn-ghost btn-sm" onClick={() => changeDate(1)} disabled={isToday}>›</button>
        </div>
      </div>

      {/* Daily summary */}
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-around", textAlign: "center" }}>
          <div>
            <div style={{ fontSize: 24, fontWeight: 900 }}>{totals.calories}</div>
            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>kcal</div>
            <div style={{ fontSize: 10, color: totals.calories <= targets.calories ? "var(--success)" : "var(--danger)" }}>
              {targets.calories - totals.calories > 0 ? `${targets.calories - totals.calories} left` : "over goal"}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "var(--primary)" }}>{totals.protein}g</div>
            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>protein</div>
            <div style={{ fontSize: 10, color: "var(--text-dim)" }}>/ {targets.protein}g</div>
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "var(--warning)" }}>{totals.carbs}g</div>
            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>carbs</div>
            <div style={{ fontSize: 10, color: "var(--text-dim)" }}>/ {targets.carbs}g</div>
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "var(--success)" }}>{totals.fat}g</div>
            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>fat</div>
            <div style={{ fontSize: 10, color: "var(--text-dim)" }}>/ {targets.fat}g</div>
          </div>
        </div>
      </div>

      {/* Meals */}
      {MEALS.map(meal => {
        const entries = log.meals[meal] || [];
        const mealCals = entries.reduce((s, e) => s + (e.calories || 0), 0);
        return (
          <div key={meal} className="card meal-section">
            <div className="meal-header">
              <span className="meal-title">{MEAL_ICONS[meal]} {meal.charAt(0).toUpperCase() + meal.slice(1)}</span>
              <span className="meal-cals">{mealCals} kcal</span>
            </div>
            {entries.map(entry => (
              <div key={entry.id} className="food-entry">
                <div className="food-entry-name">{entry.name}</div>
                <div className="food-entry-cals">{entry.calories} kcal</div>
                <button className="food-entry-del" onClick={() => handleRemove(meal, entry.id)}>✕</button>
              </div>
            ))}
            <button className="btn btn-ghost btn-sm" style={{ marginTop: 4, color: "var(--primary)" }} onClick={() => setAddingTo(meal)}>
              + Add Food
            </button>
          </div>
        );
      })}

      {addingTo && (
        <AddFoodModal
          meal={addingTo}
          apiKey={profile.apiKey}
          onAdd={(entry) => handleAdd(addingTo, entry)}
          onClose={() => setAddingTo(null)}
        />
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

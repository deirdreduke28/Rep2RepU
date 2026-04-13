const PREFIX = "fittrack_";

export const storage = {
  get(key, defaultValue = null) {
    try {
      const val = localStorage.getItem(PREFIX + key);
      return val ? JSON.parse(val) : defaultValue;
    } catch {
      return defaultValue;
    }
  },
  set(key, value) {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  },
  remove(key) {
    localStorage.removeItem(PREFIX + key);
  },
};

export function todayKey() {
  return new Date().toISOString().split("T")[0];
}

export function dateKey(date) {
  return new Date(date).toISOString().split("T")[0];
}

// Food log: { [dateKey]: { meals: { breakfast:[], lunch:[], dinner:[], snacks:[] } } }
export function getFoodLog(date) {
  const key = dateKey(date);
  return storage.get(`food_${key}`, { meals: { breakfast: [], lunch: [], dinner: [], snacks: [] } });
}

export function saveFoodLog(date, log) {
  const key = dateKey(date);
  storage.set(`food_${key}`, log);
}

export function addFoodEntry(date, meal, entry) {
  const log = getFoodLog(date);
  log.meals[meal].push({ ...entry, id: Date.now() });
  saveFoodLog(date, log);
  return log;
}

export function removeFoodEntry(date, meal, entryId) {
  const log = getFoodLog(date);
  log.meals[meal] = log.meals[meal].filter(e => e.id !== entryId);
  saveFoodLog(date, log);
  return log;
}

export function getDayTotals(log) {
  const all = Object.values(log.meals).flat();
  return all.reduce(
    (acc, e) => ({
      calories: acc.calories + (e.calories || 0),
      protein: +(acc.protein + (e.protein || 0)).toFixed(1),
      carbs: +(acc.carbs + (e.carbs || 0)).toFixed(1),
      fat: +(acc.fat + (e.fat || 0)).toFixed(1),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

// Progress log: array of { date, weight, water, notes }
export function getProgressLog() {
  return storage.get("progress_log", []);
}

export function addProgressEntry(entry) {
  const log = getProgressLog();
  const existing = log.findIndex(e => e.date === entry.date);
  if (existing >= 0) {
    log[existing] = { ...log[existing], ...entry };
  } else {
    log.push(entry);
  }
  log.sort((a, b) => a.date.localeCompare(b.date));
  storage.set("progress_log", log);
  return log;
}

export function getTodayProgress() {
  const log = getProgressLog();
  const today = todayKey();
  return log.find(e => e.date === today) || { date: today, weight: null, water: 0, notes: "" };
}

// Workout log: { [dateKey]: { programDay, exercises: [{name,sets:[{reps,weight}]}], completed } }
export function getWorkoutLog(date) {
  const key = dateKey(date);
  return storage.get(`workout_${key}`, null);
}

export function saveWorkoutLog(date, log) {
  const key = dateKey(date);
  storage.set(`workout_${key}`, log);
}

// User profile
export function getProfile() {
  return storage.get("profile", {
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
}

export function saveProfile(profile) {
  storage.set("profile", profile);
}

// BMR / TDEE calculations (Mifflin-St Jeor)
export function calcBMR(profile) {
  const { gender, weightKg, heightCm, age } = profile;
  if (!weightKg || !heightCm || !age) return 2000;
  const w = parseFloat(weightKg);
  const h = parseFloat(heightCm);
  const a = parseFloat(age);
  if (gender === "female") {
    return Math.round(10 * w + 6.25 * h - 5 * a - 161);
  }
  return Math.round(10 * w + 6.25 * h - 5 * a + 5);
}

const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export function calcTDEE(profile) {
  const bmr = calcBMR(profile);
  const mult = ACTIVITY_MULTIPLIERS[profile.activityLevel] || 1.55;
  return Math.round(bmr * mult);
}

export function calcGoalCalories(profile) {
  const tdee = calcTDEE(profile);
  const goal = profile.goal;
  if (goal === "weight_loss") return tdee - 500;
  if (goal === "muscle_gain") return tdee + 300;
  return tdee;
}

export function calcMacroTargets(profile) {
  const calories = calcGoalCalories(profile);
  const w = parseFloat(profile.weightKg) || 75;
  let protein, fat, carbs;
  if (profile.goal === "muscle_gain") {
    protein = Math.round(w * 2.2);
    fat = Math.round((calories * 0.25) / 9);
    carbs = Math.round((calories - protein * 4 - fat * 9) / 4);
  } else if (profile.goal === "weight_loss") {
    protein = Math.round(w * 2.0);
    fat = Math.round((calories * 0.3) / 9);
    carbs = Math.round((calories - protein * 4 - fat * 9) / 4);
  } else {
    protein = Math.round(w * 1.8);
    fat = Math.round((calories * 0.3) / 9);
    carbs = Math.round((calories - protein * 4 - fat * 9) / 4);
  }
  return { calories, protein, carbs: Math.max(carbs, 50), fat };
}

// Stored workout program
export function getStoredProgram() {
  return storage.get("workout_program", null);
}

export function saveProgram(program) {
  storage.set("workout_program", program);
}

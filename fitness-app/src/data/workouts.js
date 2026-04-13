// Exercise library
export const EXERCISES = {
  // Strength - Push
  benchPress: { name: "Barbell Bench Press", muscle: "Chest", equipment: "gym", type: "strength" },
  inclineBench: { name: "Incline Dumbbell Press", muscle: "Chest", equipment: "gym", type: "strength" },
  pushUp: { name: "Push-Up", muscle: "Chest", equipment: "home", type: "strength" },
  shoulderPress: { name: "Overhead Press", muscle: "Shoulders", equipment: "gym", type: "strength" },
  lateralRaise: { name: "Lateral Raise", muscle: "Shoulders", equipment: "gym", type: "strength" },
  tricepDip: { name: "Tricep Dip", muscle: "Triceps", equipment: "home", type: "strength" },
  tricepPushdown: { name: "Tricep Pushdown", muscle: "Triceps", equipment: "gym", type: "strength" },
  // Strength - Pull
  barbellRow: { name: "Barbell Row", muscle: "Back", equipment: "gym", type: "strength" },
  pullUp: { name: "Pull-Up", muscle: "Back", equipment: "home", type: "strength" },
  latPulldown: { name: "Lat Pulldown", muscle: "Back", equipment: "gym", type: "strength" },
  seatedRow: { name: "Seated Cable Row", muscle: "Back", equipment: "gym", type: "strength" },
  dumbbellRow: { name: "Dumbbell Row", muscle: "Back", equipment: "gym", type: "strength" },
  bicepCurl: { name: "Barbell Bicep Curl", muscle: "Biceps", equipment: "gym", type: "strength" },
  hammerCurl: { name: "Hammer Curl", muscle: "Biceps", equipment: "gym", type: "strength" },
  facePull: { name: "Face Pull", muscle: "Rear Delts", equipment: "gym", type: "strength" },
  // Strength - Legs
  squat: { name: "Barbell Back Squat", muscle: "Quads", equipment: "gym", type: "strength" },
  frontSquat: { name: "Front Squat", muscle: "Quads", equipment: "gym", type: "strength" },
  gobletSquat: { name: "Goblet Squat", muscle: "Quads", equipment: "gym", type: "strength" },
  bodyweightSquat: { name: "Bodyweight Squat", muscle: "Quads", equipment: "home", type: "strength" },
  deadlift: { name: "Deadlift", muscle: "Hamstrings", equipment: "gym", type: "strength" },
  romanianDeadlift: { name: "Romanian Deadlift", muscle: "Hamstrings", equipment: "gym", type: "strength" },
  legPress: { name: "Leg Press", muscle: "Quads", equipment: "gym", type: "strength" },
  lungeSplit: { name: "Reverse Lunge", muscle: "Quads/Glutes", equipment: "home", type: "strength" },
  hipThrust: { name: "Barbell Hip Thrust", muscle: "Glutes", equipment: "gym", type: "strength" },
  calfRaise: { name: "Standing Calf Raise", muscle: "Calves", equipment: "gym", type: "strength" },
  // Core
  plank: { name: "Plank", muscle: "Core", equipment: "home", type: "strength" },
  crunches: { name: "Crunches", muscle: "Core", equipment: "home", type: "strength" },
  legRaise: { name: "Hanging Leg Raise", muscle: "Core", equipment: "gym", type: "strength" },
  // Cardio
  running: { name: "Running", muscle: "Cardio", equipment: "home", type: "cardio", unit: "minutes" },
  cycling: { name: "Cycling", muscle: "Cardio", equipment: "gym", type: "cardio", unit: "minutes" },
  rowing: { name: "Rowing Machine", muscle: "Cardio", equipment: "gym", type: "cardio", unit: "minutes" },
  jumpRope: { name: "Jump Rope", muscle: "Cardio", equipment: "home", type: "cardio", unit: "minutes" },
  hiit: { name: "HIIT Circuit", muscle: "Full Body", equipment: "home", type: "cardio", unit: "rounds" },
  burpees: { name: "Burpees", muscle: "Full Body", equipment: "home", type: "cardio", unit: "reps" },
  mountainClimber: { name: "Mountain Climbers", muscle: "Core/Cardio", equipment: "home", type: "cardio", unit: "reps" },
};

// 8-Week Program Templates
function makeStrengthDay(name, exercises) {
  return { name, exercises };
}

const PROGRAMS = {
  muscle_gain: {
    beginner: {
      gym: {
        name: "Beginner Muscle Building – Full Body 3x/week",
        description: "3 days per week, full body compound movements with progressive overload.",
        daysPerWeek: 3,
        schedule: ["Day A", "Rest", "Day B", "Rest", "Day A", "Rest", "Rest"],
        days: {
          "Day A": makeStrengthDay("Full Body A", [
            { key: "squat", sets: 3, reps: "8-10", rest: 90, note: "+2.5kg when you hit top of rep range" },
            { key: "benchPress", sets: 3, reps: "8-10", rest: 90 },
            { key: "barbellRow", sets: 3, reps: "8-10", rest: 90 },
            { key: "shoulderPress", sets: 3, reps: "10-12", rest: 60 },
            { key: "plank", sets: 3, reps: "30-60s", rest: 45 },
          ]),
          "Day B": makeStrengthDay("Full Body B", [
            { key: "deadlift", sets: 3, reps: "5-6", rest: 120, note: "+5kg when you hit top of rep range" },
            { key: "inclineBench", sets: 3, reps: "10-12", rest: 90 },
            { key: "latPulldown", sets: 3, reps: "10-12", rest: 90 },
            { key: "bicepCurl", sets: 3, reps: "12-15", rest: 60 },
            { key: "tricepPushdown", sets: 3, reps: "12-15", rest: 60 },
            { key: "calfRaise", sets: 3, reps: "15-20", rest: 45 },
          ]),
        },
        weeklyProgression: [
          { week: 1, note: "Learn the movements. Focus on form. Use 60-65% of max effort." },
          { week: 2, note: "Add weight where you completed all reps in week 1." },
          { week: 3, note: "Increase volume: add 1 set per main lift." },
          { week: 4, note: "Deload: reduce weight 20%, same reps. Recovery week." },
          { week: 5, note: "Back to week 3 loads. Push for new PRs." },
          { week: 6, note: "Add weight across all lifts. This should feel hard." },
          { week: 7, note: "Max intensity. Hit 5-10% above week 6 where possible." },
          { week: 8, note: "Final deload and testing. Test 1-rep max on main lifts." },
        ],
      },
      home: {
        name: "Beginner Muscle Building – Home Bodyweight 3x/week",
        description: "3 days per week, bodyweight training with progressive overload via reps and variations.",
        daysPerWeek: 3,
        schedule: ["Day A", "Rest", "Day B", "Rest", "Day A", "Rest", "Rest"],
        days: {
          "Day A": makeStrengthDay("Upper Body A", [
            { key: "pushUp", sets: 4, reps: "8-12", rest: 60 },
            { key: "pullUp", sets: 3, reps: "5-8", rest: 90 },
            { key: "tricepDip", sets: 3, reps: "10-12", rest: 60 },
            { key: "plank", sets: 3, reps: "30-60s", rest: 45 },
          ]),
          "Day B": makeStrengthDay("Lower Body B", [
            { key: "bodyweightSquat", sets: 4, reps: "15-20", rest: 60 },
            { key: "lungeSplit", sets: 3, reps: "12 each leg", rest: 60 },
            { key: "gobletSquat", sets: 3, reps: "15", rest: 60 },
            { key: "crunches", sets: 3, reps: "20", rest: 45 },
            { key: "mountainClimber", sets: 3, reps: "20 each leg", rest: 45 },
          ]),
        },
        weeklyProgression: [
          { week: 1, note: "Build the habit. Aim for clean form on every rep." },
          { week: 2, note: "Add 2 reps to each set where possible." },
          { week: 3, note: "Add 1 extra set to each exercise." },
          { week: 4, note: "Deload: reduce sets by 1, same reps." },
          { week: 5, note: "Push volume up. Try harder variations (archer pushup, pistol squat)." },
          { week: 6, note: "Max reps on every set." },
          { week: 7, note: "Add plyometric variations (jump squat, clap pushup)." },
          { week: 8, note: "Test max reps per exercise." },
        ],
      },
    },
    intermediate: {
      gym: {
        name: "Intermediate Hypertrophy – PPL 6x/week",
        description: "Push/Pull/Legs split, 6 days per week with progressive overload.",
        daysPerWeek: 6,
        schedule: ["Push", "Pull", "Legs", "Push", "Pull", "Legs", "Rest"],
        days: {
          Push: makeStrengthDay("Push Day", [
            { key: "benchPress", sets: 4, reps: "6-8", rest: 120 },
            { key: "inclineBench", sets: 3, reps: "10-12", rest: 90 },
            { key: "shoulderPress", sets: 3, reps: "10-12", rest: 90 },
            { key: "lateralRaise", sets: 4, reps: "15-20", rest: 60 },
            { key: "tricepPushdown", sets: 3, reps: "12-15", rest: 60 },
            { key: "tricepDip", sets: 3, reps: "10-12", rest: 60 },
          ]),
          Pull: makeStrengthDay("Pull Day", [
            { key: "barbellRow", sets: 4, reps: "6-8", rest: 120 },
            { key: "latPulldown", sets: 3, reps: "10-12", rest: 90 },
            { key: "seatedRow", sets: 3, reps: "10-12", rest: 90 },
            { key: "facePull", sets: 4, reps: "15-20", rest: 60 },
            { key: "bicepCurl", sets: 3, reps: "12-15", rest: 60 },
            { key: "hammerCurl", sets: 3, reps: "12-15", rest: 60 },
          ]),
          Legs: makeStrengthDay("Leg Day", [
            { key: "squat", sets: 4, reps: "6-8", rest: 120 },
            { key: "romanianDeadlift", sets: 3, reps: "10-12", rest: 90 },
            { key: "legPress", sets: 3, reps: "12-15", rest: 90 },
            { key: "lungeSplit", sets: 3, reps: "12 each", rest: 60 },
            { key: "hipThrust", sets: 3, reps: "12-15", rest: 60 },
            { key: "calfRaise", sets: 4, reps: "15-20", rest: 45 },
          ]),
        },
        weeklyProgression: [
          { week: 1, note: "Establish baseline weights. Log everything." },
          { week: 2, note: "Micro-load: +2.5kg upper, +5kg lower." },
          { week: 3, note: "Increase sets on weak points." },
          { week: 4, note: "Deload: 60% volume, same intensity." },
          { week: 5, note: "New rep ranges: focus on 8-10 across." },
          { week: 6, note: "Push personal bests on main lifts." },
          { week: 7, note: "High intensity, drop sets on isolation work." },
          { week: 8, note: "Peak week. Test strength, assess progress." },
        ],
      },
    },
  },
  weight_loss: {
    beginner: {
      gym: {
        name: "Fat Loss Circuit – 4x/week",
        description: "Metabolic resistance training + cardio for maximum calorie burn.",
        daysPerWeek: 4,
        schedule: ["Circuit A", "Cardio", "Rest", "Circuit B", "Cardio", "Rest", "Rest"],
        days: {
          "Circuit A": makeStrengthDay("Upper Body Circuit", [
            { key: "pushUp", sets: 3, reps: "15", rest: 30 },
            { key: "dumbbellRow", sets: 3, reps: "15 each", rest: 30 },
            { key: "shoulderPress", sets: 3, reps: "15", rest: 30 },
            { key: "bicepCurl", sets: 3, reps: "15", rest: 30 },
            { key: "burpees", sets: 3, reps: "10", rest: 45 },
          ]),
          "Circuit B": makeStrengthDay("Lower Body Circuit", [
            { key: "gobletSquat", sets: 3, reps: "20", rest: 30 },
            { key: "lungeSplit", sets: 3, reps: "15 each", rest: 30 },
            { key: "hipThrust", sets: 3, reps: "20", rest: 30 },
            { key: "calfRaise", sets: 3, reps: "25", rest: 30 },
            { key: "mountainClimber", sets: 3, reps: "30", rest: 45 },
          ]),
          Cardio: makeStrengthDay("LISS Cardio", [
            { key: "running", sets: 1, reps: "30-45 min", rest: 0, note: "Zone 2: 60-70% max heart rate" },
          ]),
        },
        weeklyProgression: [
          { week: 1, note: "3 days/week. Focus on consistency over intensity." },
          { week: 2, note: "Add 4th day. Reduce rest between circuit exercises." },
          { week: 3, note: "Increase cardio duration by 5 min." },
          { week: 4, note: "Light deload. 2 workouts, shorter sessions." },
          { week: 5, note: "Introduce HIIT on cardio days (20 min)." },
          { week: 6, note: "Increase circuit weight. Shorter rest periods." },
          { week: 7, note: "Add finisher: 10-min AMRAP at end of sessions." },
          { week: 8, note: "Assessment week. Measure body composition progress." },
        ],
      },
      home: {
        name: "Fat Loss Home Workout – 4x/week",
        description: "Bodyweight HIIT and circuit training for fat loss at home.",
        daysPerWeek: 4,
        schedule: ["HIIT A", "Rest", "HIIT B", "Rest", "HIIT A", "Rest", "HIIT B"],
        days: {
          "HIIT A": makeStrengthDay("HIIT Upper", [
            { key: "pushUp", sets: 4, reps: "15", rest: 30 },
            { key: "pullUp", sets: 3, reps: "max", rest: 45 },
            { key: "burpees", sets: 4, reps: "10", rest: 30 },
            { key: "mountainClimber", sets: 4, reps: "30", rest: 30 },
            { key: "jumpRope", sets: 3, reps: "60s", rest: 30 },
          ]),
          "HIIT B": makeStrengthDay("HIIT Lower", [
            { key: "bodyweightSquat", sets: 4, reps: "20", rest: 30 },
            { key: "lungeSplit", sets: 3, reps: "15 each", rest: 30 },
            { key: "burpees", sets: 4, reps: "10", rest: 30 },
            { key: "mountainClimber", sets: 4, reps: "30", rest: 30 },
            { key: "hiit", sets: 1, reps: "3 rounds", rest: 60 },
          ]),
        },
        weeklyProgression: [
          { week: 1, note: "3 days only. Get comfortable with the movements." },
          { week: 2, note: "Add 4th session. Reduce rest by 5 seconds." },
          { week: 3, note: "Increase reps by 3-5 per exercise." },
          { week: 4, note: "Deload: 2 short sessions." },
          { week: 5, note: "Increase rounds from 3 to 4." },
          { week: 6, note: "Add 1 more exercise per session." },
          { week: 7, note: "Max intensity. Minimal rest (15-20s)." },
          { week: 8, note: "Final week. Celebrate progress!" },
        ],
      },
    },
  },
  general_fitness: {
    beginner: {
      gym: {
        name: "General Fitness – 3x/week Full Body",
        description: "Balanced strength and cardio for overall health and fitness.",
        daysPerWeek: 3,
        schedule: ["Full Body", "Rest", "Full Body", "Rest", "Full Body", "Rest", "Rest"],
        days: {
          "Full Body": makeStrengthDay("Full Body + Cardio", [
            { key: "squat", sets: 3, reps: "10", rest: 90 },
            { key: "benchPress", sets: 3, reps: "10", rest: 90 },
            { key: "barbellRow", sets: 3, reps: "10", rest: 90 },
            { key: "plank", sets: 3, reps: "30-45s", rest: 45 },
            { key: "running", sets: 1, reps: "20 min", rest: 0, note: "Moderate pace after lifting" },
          ]),
        },
        weeklyProgression: [
          { week: 1, note: "Build the habit. 3 sessions this week." },
          { week: 2, note: "Small weight increases on each lift." },
          { week: 3, note: "Add 5 min to cardio portion." },
          { week: 4, note: "Easy deload week." },
          { week: 5, note: "Increase weight and cardio duration." },
          { week: 6, note: "Add a 4th session if feeling good." },
          { week: 7, note: "High effort week." },
          { week: 8, note: "Reassess goals. Great job!" },
        ],
      },
    },
  },
};

export function generateProgram({ goal, experience, equipment }) {
  const exp = experience || "beginner";
  const equip = equipment || "gym";

  const programDef =
    PROGRAMS[goal]?.[exp]?.[equip] ||
    PROGRAMS[goal]?.beginner?.gym ||
    PROGRAMS.general_fitness.beginner.gym;

  // Build full 8-week calendar
  const weeks = [];
  for (let w = 0; w < 8; w++) {
    const progression = programDef.weeklyProgression[w];
    const weekDays = [];
    for (let d = 0; d < 7; d++) {
      const dayTemplate = programDef.schedule[d % programDef.schedule.length];
      const isRest = dayTemplate === "Rest";
      weekDays.push({
        weekNum: w + 1,
        dayNum: d + 1,
        label: isRest ? "Rest" : dayTemplate,
        isRest,
        workout: isRest ? null : programDef.days[dayTemplate],
      });
    }
    weeks.push({ weekNum: w + 1, note: progression?.note || "", days: weekDays });
  }

  return {
    ...programDef,
    weeks,
    goal,
    experience: exp,
    equipment: equip,
    generatedAt: new Date().toISOString(),
  };
}

export function getExercise(key) {
  return EXERCISES[key] || { name: key, muscle: "Unknown", equipment: "any", type: "strength" };
}

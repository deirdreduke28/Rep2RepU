// Food database with per-100g nutritional values
// { name, calories, protein, carbs, fat, fiber, category }
export const FOOD_DB = [
  // Proteins
  { id: 1, name: "Chicken Breast (cooked)", calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0, category: "Protein" },
  { id: 2, name: "Salmon (cooked)", calories: 208, protein: 20, carbs: 0, fat: 13, fiber: 0, category: "Protein" },
  { id: 3, name: "Tuna (canned in water)", calories: 116, protein: 26, carbs: 0, fat: 1, fiber: 0, category: "Protein" },
  { id: 4, name: "Egg (whole)", calories: 155, protein: 13, carbs: 1.1, fat: 11, fiber: 0, category: "Protein" },
  { id: 5, name: "Egg White", calories: 52, protein: 11, carbs: 0.7, fat: 0.2, fiber: 0, category: "Protein" },
  { id: 6, name: "Greek Yogurt (0% fat)", calories: 59, protein: 10, carbs: 3.6, fat: 0.4, fiber: 0, category: "Protein" },
  { id: 7, name: "Cottage Cheese (low fat)", calories: 72, protein: 12, carbs: 2.7, fat: 1, fiber: 0, category: "Protein" },
  { id: 8, name: "Beef (lean ground, 90%)", calories: 215, protein: 26, carbs: 0, fat: 12, fiber: 0, category: "Protein" },
  { id: 9, name: "Turkey Breast (cooked)", calories: 135, protein: 30, carbs: 0, fat: 1, fiber: 0, category: "Protein" },
  { id: 10, name: "Shrimp (cooked)", calories: 99, protein: 24, carbs: 0, fat: 0.3, fiber: 0, category: "Protein" },
  { id: 11, name: "Whey Protein Powder", calories: 400, protein: 80, carbs: 8, fat: 5, fiber: 0, category: "Protein" },
  { id: 12, name: "Tofu (firm)", calories: 76, protein: 8, carbs: 2, fat: 4, fiber: 0.3, category: "Protein" },
  { id: 13, name: "Tempeh", calories: 193, protein: 19, carbs: 9, fat: 11, fiber: 0, category: "Protein" },
  { id: 14, name: "Sardines (canned)", calories: 208, protein: 25, carbs: 0, fat: 11, fiber: 0, category: "Protein" },
  // Carbs / Grains
  { id: 15, name: "White Rice (cooked)", calories: 130, protein: 2.7, carbs: 28, fat: 0.3, fiber: 0.4, category: "Grains" },
  { id: 16, name: "Brown Rice (cooked)", calories: 123, protein: 2.7, carbs: 26, fat: 1, fiber: 1.8, category: "Grains" },
  { id: 17, name: "Oats (dry)", calories: 389, protein: 17, carbs: 66, fat: 7, fiber: 11, category: "Grains" },
  { id: 18, name: "Bread (whole wheat, 1 slice)", calories: 247, protein: 13, carbs: 41, fat: 4, fiber: 7, category: "Grains" },
  { id: 19, name: "Pasta (cooked)", calories: 131, protein: 5, carbs: 25, fat: 1.1, fiber: 1.8, category: "Grains" },
  { id: 20, name: "Quinoa (cooked)", calories: 120, protein: 4.4, carbs: 21, fat: 1.9, fiber: 2.8, category: "Grains" },
  { id: 21, name: "Sweet Potato (cooked)", calories: 90, protein: 2, carbs: 21, fat: 0.1, fiber: 3.3, category: "Grains" },
  { id: 22, name: "White Potato (boiled)", calories: 87, protein: 1.9, carbs: 20, fat: 0.1, fiber: 1.8, category: "Grains" },
  // Vegetables
  { id: 23, name: "Broccoli", calories: 34, protein: 2.8, carbs: 7, fat: 0.4, fiber: 2.6, category: "Vegetables" },
  { id: 24, name: "Spinach", calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4, fiber: 2.2, category: "Vegetables" },
  { id: 25, name: "Bell Pepper", calories: 31, protein: 1, carbs: 6, fat: 0.3, fiber: 2.1, category: "Vegetables" },
  { id: 26, name: "Cucumber", calories: 15, protein: 0.7, carbs: 3.6, fat: 0.1, fiber: 0.5, category: "Vegetables" },
  { id: 27, name: "Tomato", calories: 18, protein: 0.9, carbs: 3.9, fat: 0.2, fiber: 1.2, category: "Vegetables" },
  { id: 28, name: "Lettuce (romaine)", calories: 17, protein: 1.2, carbs: 3.3, fat: 0.3, fiber: 2.1, category: "Vegetables" },
  { id: 29, name: "Carrots", calories: 41, protein: 0.9, carbs: 10, fat: 0.2, fiber: 2.8, category: "Vegetables" },
  { id: 30, name: "Zucchini", calories: 17, protein: 1.2, carbs: 3.1, fat: 0.3, fiber: 1, category: "Vegetables" },
  { id: 31, name: "Asparagus", calories: 20, protein: 2.2, carbs: 3.7, fat: 0.1, fiber: 2.1, category: "Vegetables" },
  { id: 32, name: "Mushrooms", calories: 22, protein: 3.1, carbs: 3.3, fat: 0.3, fiber: 1, category: "Vegetables" },
  { id: 33, name: "Kale", calories: 49, protein: 4.3, carbs: 9, fat: 0.9, fiber: 3.6, category: "Vegetables" },
  { id: 34, name: "Cauliflower", calories: 25, protein: 1.9, carbs: 5, fat: 0.3, fiber: 2, category: "Vegetables" },
  // Fruits
  { id: 35, name: "Banana", calories: 89, protein: 1.1, carbs: 23, fat: 0.3, fiber: 2.6, category: "Fruits" },
  { id: 36, name: "Apple", calories: 52, protein: 0.3, carbs: 14, fat: 0.2, fiber: 2.4, category: "Fruits" },
  { id: 37, name: "Blueberries", calories: 57, protein: 0.7, carbs: 14, fat: 0.3, fiber: 2.4, category: "Fruits" },
  { id: 38, name: "Strawberries", calories: 32, protein: 0.7, carbs: 8, fat: 0.3, fiber: 2, category: "Fruits" },
  { id: 39, name: "Orange", calories: 47, protein: 0.9, carbs: 12, fat: 0.1, fiber: 2.4, category: "Fruits" },
  { id: 40, name: "Mango", calories: 60, protein: 0.8, carbs: 15, fat: 0.4, fiber: 1.6, category: "Fruits" },
  { id: 41, name: "Avocado", calories: 160, protein: 2, carbs: 9, fat: 15, fiber: 6.7, category: "Fruits" },
  { id: 42, name: "Watermelon", calories: 30, protein: 0.6, carbs: 8, fat: 0.2, fiber: 0.4, category: "Fruits" },
  // Fats / Nuts
  { id: 43, name: "Almonds", calories: 579, protein: 21, carbs: 22, fat: 50, fiber: 12.5, category: "Fats/Nuts" },
  { id: 44, name: "Walnuts", calories: 654, protein: 15, carbs: 14, fat: 65, fiber: 6.7, category: "Fats/Nuts" },
  { id: 45, name: "Peanut Butter", calories: 588, protein: 25, carbs: 20, fat: 50, fiber: 6, category: "Fats/Nuts" },
  { id: 46, name: "Olive Oil", calories: 884, protein: 0, carbs: 0, fat: 100, fiber: 0, category: "Fats/Nuts" },
  { id: 47, name: "Coconut Oil", calories: 862, protein: 0, carbs: 0, fat: 100, fiber: 0, category: "Fats/Nuts" },
  { id: 48, name: "Chia Seeds", calories: 486, protein: 17, carbs: 42, fat: 31, fiber: 34, category: "Fats/Nuts" },
  { id: 49, name: "Flaxseeds", calories: 534, protein: 18, carbs: 29, fat: 42, fiber: 27, category: "Fats/Nuts" },
  // Dairy
  { id: 50, name: "Milk (whole)", calories: 61, protein: 3.2, carbs: 4.8, fat: 3.3, fiber: 0, category: "Dairy" },
  { id: 51, name: "Milk (skim)", calories: 34, protein: 3.4, carbs: 4.9, fat: 0.1, fiber: 0, category: "Dairy" },
  { id: 52, name: "Cheddar Cheese", calories: 403, protein: 25, carbs: 1.3, fat: 33, fiber: 0, category: "Dairy" },
  { id: 53, name: "Mozzarella", calories: 280, protein: 28, carbs: 2.2, fat: 17, fiber: 0, category: "Dairy" },
  // Legumes
  { id: 54, name: "Black Beans (cooked)", calories: 132, protein: 8.9, carbs: 24, fat: 0.5, fiber: 8.7, category: "Legumes" },
  { id: 55, name: "Chickpeas (cooked)", calories: 164, protein: 8.9, carbs: 27, fat: 2.6, fiber: 7.6, category: "Legumes" },
  { id: 56, name: "Lentils (cooked)", calories: 116, protein: 9, carbs: 20, fat: 0.4, fiber: 7.9, category: "Legumes" },
  { id: 57, name: "Edamame", calories: 121, protein: 11, carbs: 10, fat: 5, fiber: 5.2, category: "Legumes" },
];

export const COMMON_UNITS = [
  { label: "grams (g)", value: "g", multiplier: 1 },
  { label: "ounces (oz)", value: "oz", multiplier: 28.35 },
  { label: "cup (240ml)", value: "cup", multiplier: 240 },
  { label: "tablespoon", value: "tbsp", multiplier: 15 },
  { label: "teaspoon", value: "tsp", multiplier: 5 },
  { label: "piece / serving", value: "piece", multiplier: 100 },
];

export function searchFoods(query) {
  if (!query || query.length < 2) return [];
  const q = query.toLowerCase();
  return FOOD_DB.filter(f => f.name.toLowerCase().includes(q)).slice(0, 10);
}

export function calcNutrition(food, amountG) {
  const factor = amountG / 100;
  return {
    calories: Math.round(food.calories * factor),
    protein: +(food.protein * factor).toFixed(1),
    carbs: +(food.carbs * factor).toFixed(1),
    fat: +(food.fat * factor).toFixed(1),
    fiber: +(food.fiber * factor).toFixed(1),
  };
}

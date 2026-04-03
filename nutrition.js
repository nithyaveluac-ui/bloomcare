/**
 * BloomCare — Nutrition Calculator
 * Provides calorie and macro calculation using the female Mifflin-St Jeor formula.
 */

/** Activity level multipliers */
var ACTIVITY_MULTIPLIERS = {
  sedentary:  1.2,
  light:      1.375,
  moderate:   1.55,
  active:     1.725,
  very_active: 1.9
};

/**
 * Macro ratios (protein%, carbs%, fat%) by health goal.
 */
var MACRO_RATIOS = {
  lose_weight:  { protein: 40, carbs: 30, fat: 30 },
  maintain:     { protein: 30, carbs: 40, fat: 30 },
  gain_muscle:  { protein: 35, carbs: 40, fat: 25 }
};

/**
 * Calculates daily calorie requirement using the female Mifflin-St Jeor formula.
 * Formula: (10 × weight + 6.25 × height − 5 × age − 161) × activityMultiplier
 *
 * @param {number} age           — years
 * @param {number} weight        — kilograms
 * @param {number} height        — centimetres
 * @param {string} activityLevel — one of: sedentary, light, moderate, active, very_active
 * @returns {number} Estimated daily calories, rounded to nearest integer
 */
function calculateCalories(age, weight, height, activityLevel) {
  var multiplier = ACTIVITY_MULTIPLIERS[activityLevel] || 1.2;
  var bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
  return Math.round(bmr * multiplier);
}

/**
 * Derives daily macro targets from a calorie total and health goal.
 * Protein and carbs: 4 kcal/g; Fat: 9 kcal/g.
 *
 * @param {number} calories — total daily calories
 * @param {string} goal     — one of: lose_weight, maintain, gain_muscle
 * @returns {{ protein: number, carbs: number, fat: number }} grams, rounded to nearest integer
 */
function calculateMacros(calories, goal) {
  var ratios = MACRO_RATIOS[goal] || MACRO_RATIOS.maintain;
  return {
    protein: Math.round((calories * ratios.protein / 100) / 4),
    carbs:   Math.round((calories * ratios.carbs   / 100) / 4),
    fat:     Math.round((calories * ratios.fat     / 100) / 9)
  };
}

/**
 * Renders calorie and macro results into the #results element.
 *
 * @param {number} calories
 * @param {{ protein: number, carbs: number, fat: number }} macros
 */
function renderResults(calories, macros) {
  var container = document.getElementById('results');
  if (!container) return;

  container.innerHTML =
    '<div class="result-grid">' +
      _resultCard('Daily Calories', calories + ' kcal') +
      _resultCard('Protein', macros.protein + ' g') +
      _resultCard('Carbohydrates', macros.carbs + ' g') +
      _resultCard('Fat', macros.fat + ' g') +
    '</div>';

  container.style.display = 'block';
}

/**
 * Returns HTML for a single result card.
 * @param {string} label
 * @param {string} value
 * @returns {string}
 */
function _resultCard(label, value) {
  return (
    '<div class="result-card">' +
      '<div class="rc-label">' + label + '</div>' +
      '<div class="rc-value">' + value + '</div>' +
    '</div>'
  );
}

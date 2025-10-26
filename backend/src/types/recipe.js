/**
 * @typedef {Object} Ingredient
 * @property {string} name - Ingredient name
 * @property {string} amount - Amount/quantity
 * @property {string} [unit] - Unit of measurement
 */

/**
 * @typedef {Object} Step
 * @property {number} stepNumber - Step number in sequence
 * @property {string} instruction - Step instruction
 * @property {number} [duration] - Duration in minutes (if applicable)
 * @property {string[]} [ingredients] - Ingredients used in this step
 */

/**
 * @typedef {Object} Recipe
 * @property {string} title - Recipe title
 * @property {string} description - Recipe description
 * @property {number} servings - Number of servings
 * @property {number} totalTime - Total time in minutes
 * @property {number} [prepTime] - Prep time in minutes
 * @property {number} [cookTime] - Cook time in minutes
 * @property {Ingredient[]} ingredients - List of ingredients
 * @property {Step[]} steps - Cooking steps
 * @property {string[]} [tags] - Recipe tags/categories
 * @property {string} sourceUrl - Original recipe URL
 */

export {};

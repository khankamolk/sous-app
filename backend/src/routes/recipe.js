import express from 'express';
import { parseRecipe } from '../services/recipeParser.js';
import { fetchWebContent } from '../utils/webScraper.js';

const router = express.Router();

/**
 * POST /api/recipe/parse
 * Parse a recipe from a URL
 */
router.post('/parse', async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    // Validate URL format
    try {
      new URL(url);
    } catch (e) {
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    console.log(`📋 Parsing recipe from: ${url}`);

    // Fetch web content
    const content = await fetchWebContent(url);

    // Parse recipe using Claude
    const recipe = await parseRecipe(content, url);

    res.json({
      success: true,
      recipe
    });

  } catch (error) {
    console.error('Error parsing recipe:', error);
    res.status(500).json({ 
      error: 'Failed to parse recipe',
      message: error.message 
    });
  }
});

/**
 * POST /api/recipe/cooking-context
 * Get cooking context for Vapi assistant
 */
router.post('/cooking-context', async (req, res) => {
  try {
    const { recipe, currentStep } = req.body;

    if (!recipe) {
      return res.status(400).json({ error: 'Recipe is required' });
    }

    // Format context for Vapi
    const context = {
      recipeTitle: recipe.title,
      currentStep: currentStep || 1,
      totalSteps: recipe.steps.length,
      ingredients: recipe.ingredients,
      steps: recipe.steps,
      instructions: `You are a helpful cooking assistant. Guide the user through making ${recipe.title}. 
      Current step is ${currentStep || 1} of ${recipe.steps.length}.
      Be encouraging, clear, and helpful. Answer questions about the recipe.`
    };

    res.json({
      success: true,
      context
    });

  } catch (error) {
    console.error('Error creating cooking context:', error);
    res.status(500).json({ 
      error: 'Failed to create cooking context',
      message: error.message 
    });
  }
});

export default router;

import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';

dotenv.config();

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

/**
 * Parse recipe from content using Claude
 * @param {string} content - Raw content (HTML, transcript, etc.)
 * @param {string} sourceUrl - Original URL
 * @returns {Promise<Recipe>} - Structured recipe object
 */
export async function parseRecipe(content, sourceUrl) {
  try {
    const prompt = `Extract the recipe from this content and return ONLY valid JSON.

CRITICAL: Your response must START with { and END with }. No other text before or after. No explanations.

Content:
${content.substring(0, 8000)} 

Return this exact JSON structure:
{
  "title": "Recipe title",
  "description": "Brief description",
  "servings": 4,
  "totalTime": 30,
  "prepTime": 10,
  "cookTime": 20,
  "ingredients": [
    {
      "name": "ingredient name",
      "amount": "2",
      "unit": "cups"
    }
  ],
  "steps": [
    {
      "stepNumber": 1,
      "instruction": "Detailed instruction",
      "duration": 5,
      "ingredients": ["ingredient used"]
    }
  ],
  "tags": ["quick", "easy"],
  "sourceUrl": "${sourceUrl}"
}

Return ONLY this JSON object. No markdown, no code blocks, no explanations. Just the raw JSON starting with { and ending with }.`;

    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    });

    const responseText = message.content[0].text;
    console.log('Claude response preview:', responseText.substring(0, 200));
    
    // Clean up response - remove markdown code blocks and extra text
    let jsonText = responseText
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim();
    
    // Try to extract JSON object
    const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      jsonText = jsonMatch[0];
    }

    // Try to parse
    let recipe;
    try {
      recipe = JSON.parse(jsonText);
    } catch (parseError) {
      console.error('JSON parse failed. Raw text:', jsonText.substring(0, 500));
      throw new Error(`Claude returned invalid JSON. Try a different recipe URL or simpler website.`);
    }
    
    // Validate structure
    if (!recipe.title || !recipe.steps || !Array.isArray(recipe.steps)) {
      throw new Error('Parsed recipe is missing required fields (title, steps)');
    }
    
    return recipe;

  } catch (error) {
    console.error('Error in parseRecipe:', error);
    throw new Error(`Failed to parse recipe: ${error.message}`);
  }
}

/**
 * Get cooking guidance for current step using Claude
 * @param {Recipe} recipe - Recipe object
 * @param {number} currentStep - Current step number
 * @param {string} userQuestion - User's question (optional)
 * @returns {Promise<string>} - AI response
 */
export async function getCookingGuidance(recipe, currentStep, userQuestion = '') {
  try {
    const step = recipe.steps.find(s => s.stepNumber === currentStep);
    
    if (!step) {
      return "I couldn't find that step. Could you let me know which step you're on?";
    }

    const prompt = `You are a friendly cooking assistant helping someone make ${recipe.title}.

Current Step ${currentStep} of ${recipe.steps.length}:
${step.instruction}

${userQuestion ? `User's question: ${userQuestion}` : ''}

Recipe context:
- Ingredients: ${recipe.ingredients.map(i => `${i.amount} ${i.name}`).join(', ')}
- All steps: ${recipe.steps.map(s => `${s.stepNumber}. ${s.instruction}`).join(' ')}

Provide helpful, concise guidance. Be encouraging and clear. If they ask about timing, reference the recipe's times.`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 500,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    });

    return message.content[0].text;

  } catch (error) {
    console.error('Error in getCookingGuidance:', error);
    throw new Error(`Failed to get cooking guidance: ${error.message}`);
  }
}
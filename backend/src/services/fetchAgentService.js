import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

const RAG_AGENT_URL = 'http://localhost:8001/submit';

/**
 * Send message to RAG agent (local Python agent)
 */
async function sendToRAGAgent(message) {
  try {
    console.log(`📡 Sending to RAG agent:`, JSON.stringify(message).substring(0, 150));

    const response = await fetch(RAG_AGENT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(message)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`RAG agent request failed (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    console.log(`✅ RAG agent response:`, data.response?.substring(0, 100) || 'No response');
    
    return data;
  } catch (error) {
    console.error(`❌ Error contacting RAG agent:`, error.message);
    throw error;
  }
}

/**
 * Index a parsed recipe in RAG agent
 */
export async function indexRecipe(recipe) {
  try {
    console.log(`📚 Indexing recipe in RAG agent: ${recipe.title}`);

    const response = await sendToRAGAgent({
      action: 'index_recipe',
      recipe: {
        id: recipe.id || `recipe_${Date.now()}`,
        title: recipe.title,
        description: recipe.description,
        ingredients: recipe.ingredients,
        steps: recipe.steps,
        totalTime: recipe.totalTime,
        servings: recipe.servings,
        tags: recipe.tags || [],
        sourceUrl: recipe.sourceUrl
      }
    });

    return {
      success: response.success,
      recipeId: response.data?.recipe_id
    };
  } catch (error) {
    console.error('Index recipe error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Query RAG agent with voice input and context
 */
export async function queryRAGAgent(query, recipeContext = null, currentStep = null) {
  try {
    console.log(`🎤 Querying RAG agent: "${query}"`);

    const response = await sendToRAGAgent({
      action: 'query',
      query: query,
      recipe_context: recipeContext,
      current_step: currentStep
    });

    return {
      success: response.success,
      response: response.response,
      shouldRespond: response.should_respond,
      data: response.data
    };
  } catch (error) {
    console.error('Query RAG agent error:', error);
    return {
      success: false,
      response: "Sorry, I couldn't process that right now.",
      shouldRespond: true
    };
  }
}

/**
 * Scrape cooking knowledge from URL and add to RAG agent
 */
export async function scrapeKnowledge(url) {
  try {
    console.log(`🌐 Scraping knowledge from: ${url}`);

    const response = await sendToRAGAgent({
      action: 'scrape_knowledge',
      url: url
    });

    return {
      success: response.success,
      message: response.response,
      chunksAdded: response.data?.chunks_added
    };
  } catch (error) {
    console.error('Scrape knowledge error:', error);
    return { success: false, error: error.message };
  }
}

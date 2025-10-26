# 🤖 Fetch.ai Agents + Deepgram Integration Guide

## Overview

Integrating **Fetch.ai agents** with **Deepgram voice** creates a powerful AI cooking assistant:

- 🧑 **User Agent**: Tracks preferences, dietary restrictions, cooking history
- 📚 **RAG Agent**: Searches recipe knowledge base, provides cooking tips
- 🎙️ **Deepgram**: Handles voice input/output
- 📖 **Recipe Parser**: Sends parsed recipes to agents for indexing

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        User Interface                        │
│  (Voice Input via Deepgram + Recipe URL Input)              │
└───────────────────┬──────────────────┬──────────────────────┘
                    │                  │
        ┌───────────▼────────┐    ┌───▼──────────────┐
        │  Voice Command     │    │  Recipe Parser   │
        │  (Deepgram STT)    │    │  (Claude)        │
        └───────────┬────────┘    └───┬──────────────┘
                    │                  │
                    │                  │ Parsed Recipe
                    │                  ▼
                    │         ┌────────────────────┐
                    │         │  RAG Agent         │
                    │         │  (Index Recipe)    │
                    │         └────────────────────┘
                    │
        ┌───────────▼────────────────────────────┐
        │      Command Processor                 │
        │  (Decide: User Agent or RAG Agent?)   │
        └───────────┬────────────────────────────┘
                    │
        ┌───────────┴────────────┐
        │                        │
    ┌───▼──────────┐    ┌───────▼─────────┐
    │ User Agent   │    │   RAG Agent     │
    │ (Preferences)│    │   (Search)      │
    └───┬──────────┘    └───────┬─────────┘
        │                        │
        └───────────┬────────────┘
                    │
                    ▼
        ┌───────────────────────┐
        │  Generate Response    │
        │  (Claude + Agent Data)│
        └───────────┬───────────┘
                    │
                    ▼
        ┌───────────────────────┐
        │  Text-to-Speech       │
        │  (Deepgram TTS)       │
        └───────────────────────┘
```

## Setup Guide

### Step 1: Environment Variables

Add to `backend/.env`:

```bash
# Existing keys
ANTHROPIC_API_KEY=your_anthropic_key
DEEPGRAM_API_KEY=your_deepgram_key

# Fetch.ai Agent Addresses
FETCH_USER_AGENT_ADDRESS=agent1q...your-user-agent-address
FETCH_RAG_AGENT_ADDRESS=agent1q...your-rag-agent-address

# Fetch.ai API Configuration
FETCH_API_KEY=your_fetch_api_key
FETCH_AGENT_ENDPOINT=https://agentverse.ai/v1/almanac
# Or if using local agents:
# FETCH_USER_AGENT_URL=http://localhost:8000
# FETCH_RAG_AGENT_URL=http://localhost:8001
```

### Step 2: Install Fetch.ai SDK

```bash
cd backend
npm install node-fetch
# Fetch.ai doesn't have an official npm package, we'll use REST API
```

### Step 3: Create Fetch.ai Agent Service

Create `backend/src/services/fetchAgentService.js`:

```javascript
import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

const USER_AGENT_ADDRESS = process.env.FETCH_USER_AGENT_ADDRESS;
const RAG_AGENT_ADDRESS = process.env.FETCH_RAG_AGENT_ADDRESS;
const FETCH_ENDPOINT = process.env.FETCH_AGENT_ENDPOINT || 'https://agentverse.ai/v1/almanac';

/**
 * Send message to Fetch.ai agent via Almanac
 */
async function sendToAgent(agentAddress, message) {
  try {
    const response = await fetch(`${FETCH_ENDPOINT}/agents/${agentAddress}/submit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.FETCH_API_KEY || ''}`
      },
      body: JSON.stringify({
        message: message,
        timestamp: new Date().toISOString()
      })
    });

    if (!response.ok) {
      throw new Error(`Agent request failed: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`Error contacting agent ${agentAddress}:`, error);
    throw error;
  }
}

/**
 * USER AGENT - Store and retrieve user preferences
 */
export async function getUserPreferences(userId) {
  try {
    console.log(`👤 Getting preferences for user: ${userId}`);

    const response = await sendToAgent(USER_AGENT_ADDRESS, {
      action: 'get_preferences',
      user_id: userId
    });

    return {
      success: true,
      preferences: response.data || {
        dietary_restrictions: [],
        favorite_cuisines: [],
        skill_level: 'intermediate',
        cooking_history: []
      }
    };

  } catch (error) {
    console.error('Get user preferences error:', error);
    return {
      success: false,
      preferences: {},
      error: error.message
    };
  }
}

/**
 * USER AGENT - Store cooking session
 */
export async function storeCookingSession(userId, recipe, completedSteps) {
  try {
    console.log(`💾 Storing cooking session for user: ${userId}`);

    await sendToAgent(USER_AGENT_ADDRESS, {
      action: 'store_session',
      user_id: userId,
      recipe_id: recipe.title,
      recipe_title: recipe.title,
      completed_steps: completedSteps,
      total_steps: recipe.steps.length,
      timestamp: new Date().toISOString()
    });

    return { success: true };

  } catch (error) {
    console.error('Store cooking session error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * USER AGENT - Update dietary preferences
 */
export async function updateUserPreferences(userId, preferences) {
  try {
    console.log(`✏️ Updating preferences for user: ${userId}`);

    await sendToAgent(USER_AGENT_ADDRESS, {
      action: 'update_preferences',
      user_id: userId,
      preferences: preferences
    });

    return { success: true };

  } catch (error) {
    console.error('Update preferences error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * RAG AGENT - Index parsed recipe
 */
export async function indexRecipe(recipe) {
  try {
    console.log(`📚 Indexing recipe: ${recipe.title}`);

    const response = await sendToAgent(RAG_AGENT_ADDRESS, {
      action: 'index_recipe',
      recipe: {
        id: `recipe_${Date.now()}`,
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
      success: true,
      recipeId: response.recipe_id || `recipe_${Date.now()}`
    };

  } catch (error) {
    console.error('Index recipe error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * RAG AGENT - Search recipes by query
 */
export async function searchRecipes(query, filters = {}) {
  try {
    console.log(`🔍 Searching recipes: ${query}`);

    const response = await sendToAgent(RAG_AGENT_ADDRESS, {
      action: 'search',
      query: query,
      filters: filters,
      top_k: filters.limit || 5
    });

    return {
      success: true,
      recipes: response.results || []
    };

  } catch (error) {
    console.error('Search recipes error:', error);
    return { success: false, recipes: [], error: error.message };
  }
}

/**
 * RAG AGENT - Get cooking tips for ingredient/technique
 */
export async function getCookingTips(topic, context = {}) {
  try {
    console.log(`💡 Getting cooking tips for: ${topic}`);

    const response = await sendToAgent(RAG_AGENT_ADDRESS, {
      action: 'get_tips',
      topic: topic,
      context: context
    });

    return {
      success: true,
      tips: response.tips || []
    };

  } catch (error) {
    console.error('Get cooking tips error:', error);
    return { success: false, tips: [], error: error.message };
  }
}

/**
 * RAG AGENT - Get ingredient substitutions
 */
export async function getSubstitutions(ingredient, dietaryRestrictions = []) {
  try {
    console.log(`🔄 Getting substitutions for: ${ingredient}`);

    const response = await sendToAgent(RAG_AGENT_ADDRESS, {
      action: 'get_substitutions',
      ingredient: ingredient,
      dietary_restrictions: dietaryRestrictions
    });

    return {
      success: true,
      substitutions: response.substitutions || []
    };

  } catch (error) {
    console.error('Get substitutions error:', error);
    return { success: false, substitutions: [], error: error.message };
  }
}

/**
 * Decide which agent to use based on query intent
 */
export function determineAgentIntent(query) {
  const lowerQuery = query.toLowerCase();

  // User Agent intents
  const userIntents = [
    'my preferences',
    'my diet',
    'my history',
    'what have i cooked',
    'my favorite',
    'i am allergic',
    'i dont like',
    'remember that'
  ];

  // RAG Agent intents
  const ragIntents = [
    'how to',
    'what is',
    'substitute',
    'instead of',
    'alternative',
    'tip',
    'technique',
    'search',
    'find recipe',
    'similar'
  ];

  for (const intent of userIntents) {
    if (lowerQuery.includes(intent)) {
      return 'user_agent';
    }
  }

  for (const intent of ragIntents) {
    if (lowerQuery.includes(intent)) {
      return 'rag_agent';
    }
  }

  // Default to RAG for cooking questions
  return 'rag_agent';
}
```

### Step 4: Create Fetch.ai Routes

Create `backend/src/routes/fetchAgents.js`:

```javascript
import express from 'express';
import {
  getUserPreferences,
  updateUserPreferences,
  storeCookingSession,
  indexRecipe,
  searchRecipes,
  getCookingTips,
  getSubstitutions,
  determineAgentIntent
} from '../services/fetchAgentService.js';

const router = express.Router();

/**
 * GET /api/agents/user/preferences/:userId
 * Get user preferences from User Agent
 */
router.get('/user/preferences/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const result = await getUserPreferences(userId);
    res.json(result);
  } catch (error) {
    console.error('Get preferences error:', error);
    res.status(500).json({ error: 'Failed to get user preferences' });
  }
});

/**
 * POST /api/agents/user/preferences
 * Update user preferences
 */
router.post('/user/preferences', async (req, res) => {
  try {
    const { userId, preferences } = req.body;

    if (!userId || !preferences) {
      return res.status(400).json({ error: 'userId and preferences required' });
    }

    const result = await updateUserPreferences(userId, preferences);
    res.json(result);
  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({ error: 'Failed to update preferences' });
  }
});

/**
 * POST /api/agents/user/session
 * Store cooking session
 */
router.post('/user/session', async (req, res) => {
  try {
    const { userId, recipe, completedSteps } = req.body;

    if (!userId || !recipe) {
      return res.status(400).json({ error: 'userId and recipe required' });
    }

    const result = await storeCookingSession(userId, recipe, completedSteps);
    res.json(result);
  } catch (error) {
    console.error('Store session error:', error);
    res.status(500).json({ error: 'Failed to store session' });
  }
});

/**
 * POST /api/agents/rag/index
 * Index a recipe in RAG Agent
 */
router.post('/rag/index', async (req, res) => {
  try {
    const { recipe } = req.body;

    if (!recipe) {
      return res.status(400).json({ error: 'Recipe required' });
    }

    const result = await indexRecipe(recipe);
    res.json(result);
  } catch (error) {
    console.error('Index recipe error:', error);
    res.status(500).json({ error: 'Failed to index recipe' });
  }
});

/**
 * POST /api/agents/rag/search
 * Search recipes using RAG Agent
 */
router.post('/rag/search', async (req, res) => {
  try {
    const { query, filters } = req.body;

    if (!query) {
      return res.status(400).json({ error: 'Query required' });
    }

    const result = await searchRecipes(query, filters);
    res.json(result);
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Failed to search recipes' });
  }
});

/**
 * POST /api/agents/rag/tips
 * Get cooking tips from RAG Agent
 */
router.post('/rag/tips', async (req, res) => {
  try {
    const { topic, context } = req.body;

    if (!topic) {
      return res.status(400).json({ error: 'Topic required' });
    }

    const result = await getCookingTips(topic, context);
    res.json(result);
  } catch (error) {
    console.error('Get tips error:', error);
    res.status(500).json({ error: 'Failed to get cooking tips' });
  }
});

/**
 * POST /api/agents/rag/substitutions
 * Get ingredient substitutions
 */
router.post('/rag/substitutions', async (req, res) => {
  try {
    const { ingredient, dietaryRestrictions } = req.body;

    if (!ingredient) {
      return res.status(400).json({ error: 'Ingredient required' });
    }

    const result = await getSubstitutions(ingredient, dietaryRestrictions);
    res.json(result);
  } catch (error) {
    console.error('Get substitutions error:', error);
    res.status(500).json({ error: 'Failed to get substitutions' });
  }
});

/**
 * POST /api/agents/query
 * Smart query that routes to appropriate agent
 */
router.post('/query', async (req, res) => {
  try {
    const { query, userId, context } = req.body;

    if (!query) {
      return res.status(400).json({ error: 'Query required' });
    }

    // Determine which agent to use
    const agent = determineAgentIntent(query);
    let result;

    if (agent === 'user_agent' && userId) {
      result = await getUserPreferences(userId);
    } else {
      // Use RAG agent for cooking questions
      result = await getCookingTips(query, context);
    }

    res.json({
      success: true,
      agent: agent,
      result: result
    });

  } catch (error) {
    console.error('Query error:', error);
    res.status(500).json({ error: 'Failed to process query' });
  }
});

export default router;
```

### Step 5: Update Recipe Parser to Index Recipes

Modify `backend/src/services/recipeParser.js`:

```javascript
import { indexRecipe } from './fetchAgentService.js';

// Add this after successful recipe parsing:
export async function parseRecipe(content, sourceUrl) {
  try {
    // ... existing parsing code ...

    const recipe = JSON.parse(jsonText);
    
    // ✨ NEW: Index recipe in RAG Agent
    try {
      await indexRecipe(recipe);
      console.log('✅ Recipe indexed in RAG Agent');
    } catch (indexError) {
      console.warn('⚠️ Failed to index recipe:', indexError);
      // Don't fail the whole request if indexing fails
    }
    
    return recipe;

  } catch (error) {
    // ... existing error handling ...
  }
}
```

### Step 6: Update Voice Command Processor

Modify `backend/src/routes/voice.js` to use Fetch.ai agents:

```javascript
import { 
  determineAgentIntent,
  getCookingTips,
  getSubstitutions,
  getUserPreferences,
  searchRecipes
} from '../services/fetchAgentService.js';

// Update the process-command endpoint:
router.post('/process-command', async (req, res) => {
  try {
    const { transcript, recipe, currentStep, userId } = req.body;

    if (!transcript) {
      return res.status(400).json({ error: 'Transcript required' });
    }

    const lowerTranscript = transcript.toLowerCase();
    let action = null;
    let responseText = '';

    // Check for navigation commands first
    if (lowerTranscript.includes('next') || lowerTranscript.includes('forward')) {
      action = 'next_step';
      responseText = 'Moving to the next step';
    } 
    else if (lowerTranscript.includes('back') || lowerTranscript.includes('previous')) {
      action = 'previous_step';
      responseText = 'Going back to the previous step';
    }
    else if (lowerTranscript.includes('repeat')) {
      action = 'repeat_step';
      const stepInstruction = recipe?.steps.find(s => s.stepNumber === currentStep)?.instruction;
      responseText = `Here's the current step again: ${stepInstruction}`;
    }
    else if (lowerTranscript.includes('timer')) {
      const match = lowerTranscript.match(/(\d+)\s*(minute|min)/i);
      if (match) {
        const minutes = parseInt(match[1]);
        action = 'set_timer';
        responseText = `Setting a timer for ${minutes} minutes`;
      } else {
        responseText = 'How many minutes should I set the timer for?';
      }
    }
    // ✨ NEW: Check for substitution requests
    else if (lowerTranscript.includes('substitute') || lowerTranscript.includes('instead of')) {
      const ingredient = extractIngredient(lowerTranscript);
      if (ingredient) {
        const { substitutions } = await getSubstitutions(ingredient, []);
        if (substitutions && substitutions.length > 0) {
          responseText = `You can substitute ${ingredient} with ${substitutions.slice(0, 2).join(' or ')}`;
        } else {
          responseText = `I don't have substitution information for ${ingredient} right now`;
        }
      } else {
        responseText = 'What ingredient would you like to substitute?';
      }
    }
    // ✨ NEW: Check for user preference queries
    else if (userId && (lowerTranscript.includes('my preference') || lowerTranscript.includes('my diet'))) {
      const { preferences } = await getUserPreferences(userId);
      if (preferences.dietary_restrictions && preferences.dietary_restrictions.length > 0) {
        responseText = `Your dietary restrictions are: ${preferences.dietary_restrictions.join(', ')}`;
      } else {
        responseText = "I don't have any dietary restrictions recorded for you";
      }
    }
    // ✨ NEW: Use RAG agent for general cooking questions
    else {
      // Determine which agent and query
      const agent = determineAgentIntent(transcript);
      
      if (agent === 'rag_agent') {
        const context = recipe ? {
          recipe_title: recipe.title,
          current_step: currentStep,
          ingredients: recipe.ingredients
        } : {};
        
        const { tips } = await getCookingTips(transcript, context);
        if (tips && tips.length > 0) {
          responseText = tips[0];
        } else {
          // Fallback to Claude
          responseText = await getCookingGuidance(recipe, currentStep, transcript);
        }
      } else if (agent === 'user_agent' && userId) {
        const { preferences } = await getUserPreferences(userId);
        responseText = `Based on your preferences: ${JSON.stringify(preferences)}`;
      } else {
        // Fallback to Claude
        responseText = await getCookingGuidance(recipe, currentStep, transcript);
      }
    }

    res.json({
      success: true,
      transcript,
      action,
      response: responseText,
    });

  } catch (error) {
    console.error('Command processing error:', error);
    res.status(500).json({ 
      error: 'Failed to process command',
      message: error.message 
    });
  }
});

// Helper function to extract ingredient from question
function extractIngredient(text) {
  // Try to extract ingredient after "substitute" or "instead of"
  const patterns = [
    /substitute\s+(?:for\s+)?([a-z\s]+?)(?:\s+with|\s+for|$)/i,
    /instead\s+of\s+([a-z\s]+?)(?:\s+|$)/i,
    /replace\s+([a-z\s]+?)(?:\s+with|\s+for|$)/i
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1].trim();
    }
  }

  return null;
}
```

### Step 7: Update Backend Server

Modify `backend/src/index.js`:

```javascript
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import recipeRoutes from './routes/recipe.js';
import voiceRoutes from './routes/voice.js';
import fetchAgentRoutes from './routes/fetchAgents.js';  // ✨ NEW

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Routes
app.use('/api/recipe', recipeRoutes);
app.use('/api/voice', voiceRoutes);
app.use('/api/agents', fetchAgentRoutes);  // ✨ NEW

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Cooking Assistant API with Fetch.ai Agents is running' 
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!',
    message: err.message 
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 Health check: http://localhost:${PORT}/health`);
  console.log(`🤖 Fetch.ai Agents: User & RAG agents active`);
});
```

### Step 8: Frontend Integration

Update `frontend/src/services/api.js`:

```javascript
import axios from 'axios';
import { API_BASE_URL } from '../constants/theme';

// ... existing code ...

/**
 * Get user preferences from Fetch.ai User Agent
 */
export const getUserPreferences = async (userId) => {
  try {
    const response = await api.get(`/agents/user/preferences/${userId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to get preferences');
  }
};

/**
 * Update user preferences
 */
export const updateUserPreferences = async (userId, preferences) => {
  try {
    const response = await api.post('/agents/user/preferences', {
      userId,
      preferences
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to update preferences');
  }
};

/**
 * Store cooking session
 */
export const storeCookingSession = async (userId, recipe, completedSteps) => {
  try {
    const response = await api.post('/agents/user/session', {
      userId,
      recipe,
      completedSteps
    });
    return response.data;
  } catch (error) {
    console.error('Failed to store session:', error);
    // Don't throw - this is optional
  }
};

/**
 * Search recipes using RAG Agent
 */
export const searchRecipes = async (query, filters = {}) => {
  try {
    const response = await api.post('/agents/rag/search', {
      query,
      filters
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to search recipes');
  }
};

/**
 * Get ingredient substitutions
 */
export const getSubstitutions = async (ingredient, dietaryRestrictions = []) => {
  try {
    const response = await api.post('/agents/rag/substitutions', {
      ingredient,
      dietaryRestrictions
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to get substitutions');
  }
};
```

### Step 9: Update Voice Service

Modify `frontend/src/services/voiceService.js` to pass userId:

```javascript
// In processVoiceCommand method, add userId parameter:
async processVoiceCommand(recipe, currentStep, userId = null) {
  try {
    // ... existing recording code ...

    // Process command on backend
    const response = await axios.post(`${API_BASE_URL}/voice/process-command`, {
      transcript,
      recipe,
      currentStep,
      userId  // ✨ NEW: Pass user ID to backend
    });

    // ... rest of the code ...
  }
}
```

### Step 10: Update CookingSessionScreen

Modify `frontend/src/screens/CookingSessionScreen.js`:

```javascript
import { voiceService } from '../services/voiceService';
import { storeCookingSession } from '../services/api';  // ✨ NEW

export default function CookingSessionScreen({ route, navigation }) {
  const { recipe } = route.params;
  const [currentStep, setCurrentStep] = useState(1);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  
  // ✨ NEW: Track user (you might get this from login/auth)
  const userId = 'user_123'; // Replace with actual user ID
  
  // ✨ NEW: Track completed steps
  const [completedSteps, setCompletedSteps] = useState([]);

  const handleNextStep = () => {
    // Mark current step as completed
    if (!completedSteps.includes(currentStep)) {
      setCompletedSteps([...completedSteps, currentStep]);
    }

    if (currentStep < recipe.steps.length) {
      setCurrentStep(currentStep + 1);
    } else {
      // ✨ NEW: Store cooking session when recipe is complete
      storeCookingSession(userId, recipe, completedSteps.length + 1);
      
      Alert.alert(
        'Recipe Complete! 🎉',
        'Great job! Enjoy your meal!',
        [
          {
            text: 'Done',
            onPress: () => navigation.popToTop(),
          },
        ]
      );
    }
  };

  const toggleVoiceAssistant = async () => {
    if (!isVoiceActive) {
      try {
        setIsVoiceActive(true);

        // ✨ NEW: Pass userId to voice service
        const result = await voiceService.processVoiceCommand(
          recipe, 
          currentStep,
          userId  // Pass user ID
        );

        // Handle actions
        if (result.action === 'next_step') {
          handleNextStep();
        } else if (result.action === 'previous_step') {
          handlePreviousStep();
        } else if (result.action === 'set_timer') {
          const match = result.transcript.match(/(\d+)\s*(minute|min)/i);
          if (match) {
            const minutes = parseInt(match[1]);
            setTimeLeft(minutes * 60);
          }
        }

        setIsVoiceActive(false);

      } catch (error) {
        console.error('Voice error:', error);
        Alert.alert('Voice Error', 'Failed to process voice command');
        setIsVoiceActive(false);
      }
    }
  };

  // ... rest of component
}
```

## Testing the Integration

### 1. Start Backend
```bash
cd backend
npm install node-fetch
npm run dev
```

### 2. Test Agent Endpoints

```bash
# Test User Agent
curl -X GET http://localhost:3000/api/agents/user/preferences/user_123

# Test RAG Agent Search
curl -X POST http://localhost:3000/api/agents/rag/search \
  -H "Content-Type: application/json" \
  -d '{"query":"pasta recipes"}'

# Test Substitutions
curl -X POST http://localhost:3000/api/agents/rag/substitutions \
  -H "Content-Type: application/json" \
  -d '{"ingredient":"butter"}'
```

### 3. Test Voice Commands

In the app, try saying:
- "Can I substitute butter?" → Uses RAG Agent
- "What are my dietary restrictions?" → Uses User Agent
- "How do I dice an onion?" → Uses RAG Agent
- "Next step" → Navigation command

## Data Flow Examples

### Example 1: Recipe Parsing & Indexing
```
1. User inputs URL
2. Claude parses recipe
3. Recipe automatically indexed in RAG Agent
4. User can now search for this recipe
```

### Example 2: Voice Question with RAG
```
1. User says: "Can I use olive oil instead of butter?"
2. Deepgram transcribes
3. Backend detects "substitute" intent
4. Queries RAG Agent for substitutions
5. RAG Agent returns alternatives
6. Deepgram speaks response
```

### Example 3: User Preference Query
```
1. User says: "What are my dietary restrictions?"
2. Deepgram transcribes
3. Backend detects user preference intent
4. Queries User Agent with userId
5. User Agent returns preferences
6. Deepgram speaks response
```

## Fetch.ai Agent Examples

Your agents should implement these message handlers:

### User Agent (Python)
```python
from uagents import Agent, Context, Model

class PreferenceQuery(Model):
    action: str
    user_id: str

class SessionStore(Model):
    action: str
    user_id: str
    recipe_title: str
    completed_steps: int

user_agent = Agent(name="user_agent", seed="your-seed")

@user_agent.on_message(model=PreferenceQuery)
async def handle_preference_query(ctx: Context, sender: str, msg: PreferenceQuery):
    if msg.action == "get_preferences":
        # Fetch from database
        preferences = get_user_prefs(msg.user_id)
        await ctx.send(sender, preferences)

@user_agent.on_message(model=SessionStore)
async def handle_session_store(ctx: Context, sender: str, msg: SessionStore):
    # Store in database
    store_session(msg.user_id, msg.recipe_title, msg.completed_steps)
    await ctx.send(sender, {"success": True})
```

### RAG Agent (Python)
```python
from uagents import Agent, Context, Model

class RecipeIndex(Model):
    action: str
    recipe: dict

class RecipeSearch(Model):
    action: str
    query: str

rag_agent = Agent(name="rag_agent", seed="your-seed")

@rag_agent.on_message(model=RecipeIndex)
async def handle_index(ctx: Context, sender: str, msg: RecipeIndex):
    # Index in vector database
    recipe_id = index_recipe_in_db(msg.recipe)
    await ctx.send(sender, {"recipe_id": recipe_id})

@rag_agent.on_message(model=RecipeSearch)
async def handle_search(ctx: Context, sender: str, msg: RecipeSearch):
    # Search vector database
    results = search_recipes(msg.query)
    await ctx.send(sender, {"results": results})
```

## Environment Setup Checklist

- [ ] Get Fetch.ai agent addresses
- [ ] Add agent addresses to `.env`
- [ ] Add Fetch.ai API key to `.env` (if using Agentverse)
- [ ] Install `node-fetch` in backend
- [ ] Deploy your Fetch.ai agents (local or Agentverse)
- [ ] Test agent endpoints
- [ ] Test voice integration
- [ ] Test recipe indexing

## Troubleshooting

**"Agent not responding"**
- Check agent addresses in `.env`
- Verify agents are running (local) or deployed (Agentverse)
- Check agent endpoint URL
- Look at backend logs for errors

**"Recipe not indexed"**
- Check RAG agent logs
- Verify indexRecipe is being called
- Check if indexing fails silently (it shouldn't break parsing)

**"Voice commands not using agents"**
- Check determineAgentIntent logic
- Verify transcript is being processed
- Check backend logs to see which agent is being called

## Next Steps

1. Deploy your Fetch.ai agents
2. Test each endpoint individually
3. Integrate voice commands
4. Test full flow: parse → index → voice query
5. Add error handling and fallbacks

Good luck! 🚀🤖🎙️

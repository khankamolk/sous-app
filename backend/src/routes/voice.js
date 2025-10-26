import express from 'express';
import { transcribeAudio, textToSpeech, VOICES } from '../services/deepgramService.js';
import { getCookingGuidance } from '../services/recipeParser.js';
import { queryRAGAgent } from '../services/fetchAgentService.js';

const router = express.Router();

/**
 * POST /api/voice/transcribe
 * Transcribe audio to text
 */
router.post('/transcribe', async (req, res) => {
  try {
    const { audio } = req.body; // Base64 encoded audio

    if (!audio) {
      return res.status(400).json({ error: 'Audio data is required' });
    }

    // Convert base64 to buffer
    const audioBuffer = Buffer.from(audio, 'base64');

    // Transcribe with Deepgram
    const transcript = await transcribeAudio(audioBuffer);

    res.json({
      success: true,
      transcript,
    });

  } catch (error) {
    console.error('Transcription error:', error);
    res.status(500).json({ 
      error: 'Failed to transcribe audio',
      message: error.message 
    });
  }
});

/**
 * POST /api/voice/speak
 * Convert text to speech
 */
router.post('/speak', async (req, res) => {
  try {
    const { text, voice } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    // Convert to speech with Deepgram
    const audioBuffer = await textToSpeech(text, voice || VOICES.ASTERIA);

    // Send audio as response
    res.set('Content-Type', 'audio/mpeg');
    res.send(audioBuffer);

  } catch (error) {
    console.error('TTS error:', error);
    res.status(500).json({ 
      error: 'Failed to convert text to speech',
      message: error.message 
    });
  }
});

/**
 * POST /api/voice/process-command
 * Process voice command and return response
 */
router.post('/process-command', async (req, res) => {
  try {
    const { transcript, recipe, currentStep } = req.body;

    if (!transcript) {
      return res.status(400).json({ error: 'Transcript is required' });
    }

    if (!recipe) {
      return res.status(400).json({ error: 'Recipe is required' });
    }

    // Detect command type
    const lowerTranscript = transcript.toLowerCase();
    let action = null;
    let responseText = '';

    // Check for navigation commands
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
      const stepInstruction = recipe.steps.find(s => s.stepNumber === currentStep)?.instruction;
      responseText = `Here's the current step again: ${stepInstruction}`;
    }
    else if (lowerTranscript.includes('timer')) {
      // Extract duration
      const match = lowerTranscript.match(/(\d+)\s*(minute|min)/i);
      if (match) {
        const minutes = parseInt(match[1]);
        action = 'set_timer';
        responseText = `Setting a timer for ${minutes} minutes`;
      } else {
        responseText = 'How many minutes should I set the timer for?';
      }
    }
    else {
      // Send all other queries to RAG agent
      console.log(`   → Querying RAG agent`);
      const ragResponse = await queryRAGAgent(
        transcript,
        recipe,
        currentStep
      );

      if (ragResponse.success && ragResponse.shouldRespond) {
        responseText = ragResponse.response;
        
        // Check if RAG agent wants to trigger an action
        if (ragResponse.data?.action) {
          action = ragResponse.data.action;
        }
      } else if (ragResponse.success && !ragResponse.shouldRespond) {
        // RAG agent says don't respond (e.g., navigation command)
        responseText = '';
      } else {
        // Fallback if RAG agent fails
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

/**
 * GET /api/voice/voices
 * Get available voice options
 */
router.get('/voices', (req, res) => {
  res.json({
    success: true,
    voices: Object.entries(VOICES).map(([name, id]) => ({
      name,
      id,
      gender: id.includes('asteria') || id.includes('luna') || id.includes('stella') || 
              id.includes('athena') || id.includes('hera') ? 'female' : 'male'
    }))
  });
});

/**
 * POST /api/voice/get-deepgram-token
 * Get Deepgram API token for WebSocket connection (continuous listening)
 */
router.post('/get-deepgram-token', async (req, res) => {
  try {
    // Return Deepgram API key for WebSocket connection
    // In production, create a temporary token with limited scope
    res.json({
      success: true,
      token: process.env.DEEPGRAM_API_KEY
    });
  } catch (error) {
    console.error('Token error:', error);
    res.status(500).json({ error: 'Failed to get Deepgram token' });
  }
});

export default router;

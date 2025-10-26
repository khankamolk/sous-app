# Deepgram Voice Agent Integration Guide

## Why Deepgram?

- ✅ **Free Credits**: $200 free credits for new accounts
- ✅ **Fast**: Real-time voice processing
- ✅ **Complete**: STT (Speech-to-Text) + TTS (Text-to-Speech)
- ✅ **Voice Agents**: New AI agent feature (like Vapi)
- ✅ **Good Docs**: Easy to integrate

## Setup Steps

### 1. Get Deepgram API Key

1. Go to https://console.deepgram.com/signup
2. Sign up (get $200 free credits!)
3. Go to API Keys section
4. Create a new API key
5. Copy the key (starts with something like `xxx...`)

### 2. Add to Backend .env

```bash
# backend/.env
DEEPGRAM_API_KEY=your_deepgram_api_key_here
```

### 3. Install Deepgram SDK

```bash
cd backend
npm install @deepgram/sdk
```

## Option 1: Deepgram Voice Agents (Easiest - Recommended)

Deepgram's new Voice Agents feature is similar to Vapi - handles everything for you.

### Backend Implementation

Create a new file for Deepgram voice handling:

```javascript
// backend/src/services/deepgramVoice.js
import { createClient } from '@deepgram/sdk';

const deepgram = createClient(process.env.DEEPGRAM_API_KEY);

export async function createVoiceAgent(recipe, currentStep) {
  // Deepgram Voice Agent configuration
  const agent = {
    name: 'Cooking Assistant',
    
    // System instructions
    instructions: `You are a helpful cooking assistant guiding someone through making ${recipe.title}.
    
Current step: ${currentStep} of ${recipe.steps.length}
Current instruction: ${recipe.steps[currentStep - 1]?.instruction}

Ingredients: ${recipe.ingredients.map(i => `${i.amount} ${i.name}`).join(', ')}

Be encouraging, concise, and helpful. Keep responses under 2 sentences for voice.`,

    // Voice settings
    voice: {
      model: 'aura-asteria-en', // Female voice
      // Options: aura-asteria-en, aura-luna-en, aura-stella-en, aura-athena-en, aura-hera-en, aura-orion-en, aura-arcas-en, aura-perseus-en, aura-angus-en, aura-orpheus-en, aura-helios-en, aura-zeus-en
    },

    // LLM backend
    llm: {
      provider: 'anthropic',
      model: 'claude-3-5-sonnet-20241022',
      api_key: process.env.ANTHROPIC_API_KEY,
      temperature: 0.7,
    },

    // Functions the agent can call
    functions: [
      {
        name: 'set_timer',
        description: 'Set a cooking timer',
        parameters: {
          type: 'object',
          properties: {
            minutes: {
              type: 'number',
              description: 'Timer duration in minutes'
            },
            label: {
              type: 'string',
              description: 'What the timer is for'
            }
          },
          required: ['minutes']
        }
      },
      {
        name: 'next_step',
        description: 'Move to the next cooking step',
        parameters: {
          type: 'object',
          properties: {}
        }
      },
      {
        name: 'previous_step',
        description: 'Go back to the previous step',
        parameters: {
          type: 'object',
          properties: {}
        }
      }
    ]
  };

  return agent;
}
```

### Add API Endpoint

```javascript
// backend/src/routes/recipe.js
import { createVoiceAgent } from '../services/deepgramVoice.js';

// Add this new endpoint
router.post('/voice-agent-config', async (req, res) => {
  try {
    const { recipe, currentStep } = req.body;

    if (!recipe) {
      return res.status(400).json({ error: 'Recipe is required' });
    }

    const agentConfig = await createVoiceAgent(recipe, currentStep || 1);

    res.json({
      success: true,
      config: agentConfig
    });

  } catch (error) {
    console.error('Error creating voice agent config:', error);
    res.status(500).json({ 
      error: 'Failed to create voice agent config',
      message: error.message 
    });
  }
});
```

### Frontend Integration

```bash
cd frontend
npm install @deepgram/sdk
```

Update CookingSessionScreen.js:

```javascript
// frontend/src/screens/CookingSessionScreen.js
import { useDeepgram } from '@deepgram/sdk';
import { getCookingContext } from '../services/api';

// Inside component
const [deepgramConnection, setDeepgramConnection] = useState(null);

// Initialize Deepgram
const initializeVoice = async () => {
  try {
    // Get voice agent config from backend
    const { config } = await getCookingContext(recipe, currentStep);

    // Create Deepgram connection
    const dgConnection = await deepgram.listen.live({
      model: 'nova-2',
      language: 'en',
      smart_format: true,
      interim_results: true,
      utterance_end_ms: 1000,
    });

    // Handle transcripts
    dgConnection.on('Results', (data) => {
      const transcript = data.channel.alternatives[0].transcript;
      if (transcript) {
        handleUserSpeech(transcript);
      }
    });

    // Handle errors
    dgConnection.on('error', (error) => {
      console.error('Deepgram error:', error);
    });

    setDeepgramConnection(dgConnection);
    setIsVoiceActive(true);

  } catch (error) {
    console.error('Failed to initialize voice:', error);
    Alert.alert('Error', 'Failed to start voice assistant');
  }
};

const handleUserSpeech = async (transcript) => {
  console.log('User said:', transcript);

  // Process commands
  if (transcript.toLowerCase().includes('next step')) {
    handleNextStep();
  } else if (transcript.toLowerCase().includes('previous step')) {
    handlePreviousStep();
  } else if (transcript.toLowerCase().includes('set timer')) {
    // Extract minutes from transcript
    const minutes = extractMinutes(transcript);
    if (minutes) {
      setTimeLeft(minutes * 60);
    }
  } else {
    // Send to Claude for general cooking questions
    const response = await askCookingQuestion(transcript);
    speakResponse(response);
  }
};

const speakResponse = async (text) => {
  try {
    // Use Deepgram TTS
    const response = await fetch('https://api.deepgram.com/v1/speak?model=aura-asteria-en', {
      method: 'POST',
      headers: {
        'Authorization': `Token ${DEEPGRAM_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text }),
    });

    const audioBlob = await response.blob();
    // Play audio using expo-av
    const { sound } = await Audio.Sound.createAsync({ uri: URL.createObjectURL(audioBlob) });
    await sound.playAsync();

  } catch (error) {
    console.error('TTS error:', error);
  }
};
```

## Option 2: Manual Deepgram Integration (More Control)

If Voice Agents don't work, build it manually:

### Backend: Add Voice Endpoints

```javascript
// backend/src/routes/voice.js
import express from 'express';
import { createClient } from '@deepgram/sdk';
import { getCookingGuidance } from '../services/recipeParser.js';

const router = express.Router();
const deepgram = createClient(process.env.DEEPGRAM_API_KEY);

// Transcribe audio
router.post('/transcribe', async (req, res) => {
  try {
    const { audio } = req.body; // Base64 audio

    const { result } = await deepgram.listen.prerecorded.transcribeFile(
      Buffer.from(audio, 'base64'),
      {
        model: 'nova-2',
        smart_format: true,
      }
    );

    const transcript = result.results.channels[0].alternatives[0].transcript;

    res.json({
      success: true,
      transcript,
    });

  } catch (error) {
    console.error('Transcription error:', error);
    res.status(500).json({ error: 'Transcription failed' });
  }
});

// Text to speech
router.post('/speak', async (req, res) => {
  try {
    const { text } = req.body;

    const response = await deepgram.speak.request(
      { text },
      {
        model: 'aura-asteria-en',
      }
    );

    const stream = await response.getStream();
    const buffer = await getAudioBuffer(stream);

    res.set('Content-Type', 'audio/mpeg');
    res.send(buffer);

  } catch (error) {
    console.error('TTS error:', error);
    res.status(500).json({ error: 'TTS failed' });
  }
});

// Helper to convert stream to buffer
async function getAudioBuffer(stream) {
  const chunks = [];
  for await (const chunk of stream) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

export default router;
```

Add to index.js:
```javascript
import voiceRoutes from './routes/voice.js';
app.use('/api/voice', voiceRoutes);
```

### Frontend: Voice Recording

```javascript
// frontend/src/services/voiceService.js
import { Audio } from 'expo-av';
import axios from 'axios';
import { API_BASE_URL } from '../constants/theme';

export class VoiceService {
  constructor() {
    this.recording = null;
    this.sound = null;
  }

  async startRecording() {
    try {
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      this.recording = recording;
      console.log('Recording started');

    } catch (error) {
      console.error('Failed to start recording:', error);
      throw error;
    }
  }

  async stopRecording() {
    try {
      await this.recording.stopAndUnloadAsync();
      const uri = this.recording.getURI();
      this.recording = null;

      return uri;

    } catch (error) {
      console.error('Failed to stop recording:', error);
      throw error;
    }
  }

  async transcribe(audioUri) {
    try {
      // Read audio file as base64
      const response = await fetch(audioUri);
      const blob = await response.blob();
      const base64 = await blobToBase64(blob);

      // Send to backend for transcription
      const result = await axios.post(`${API_BASE_URL}/voice/transcribe`, {
        audio: base64,
      });

      return result.data.transcript;

    } catch (error) {
      console.error('Transcription failed:', error);
      throw error;
    }
  }

  async speak(text) {
    try {
      // Get audio from backend
      const response = await axios.post(
        `${API_BASE_URL}/voice/speak`,
        { text },
        { responseType: 'arraybuffer' }
      );

      // Convert to base64 and play
      const base64Audio = Buffer.from(response.data).toString('base64');
      const uri = `data:audio/mpeg;base64,${base64Audio}`;

      const { sound } = await Audio.Sound.createAsync({ uri });
      this.sound = sound;
      await sound.playAsync();

    } catch (error) {
      console.error('TTS failed:', error);
      throw error;
    }
  }
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result.split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
```

### Using Voice Service in CookingSessionScreen

```javascript
import { VoiceService } from '../services/voiceService';

const voiceService = new VoiceService();

const toggleVoiceAssistant = async () => {
  if (!isVoiceActive) {
    try {
      await voiceService.startRecording();
      setIsVoiceActive(true);
      
      // Stop after 3 seconds (or use voice activity detection)
      setTimeout(async () => {
        const audioUri = await voiceService.stopRecording();
        const transcript = await voiceService.transcribe(audioUri);
        
        // Process command
        await handleVoiceCommand(transcript);
        
        setIsVoiceActive(false);
      }, 3000);

    } catch (error) {
      Alert.alert('Error', 'Failed to start voice recording');
    }
  }
};

const handleVoiceCommand = async (transcript) => {
  console.log('User said:', transcript);

  // Check for commands
  if (transcript.toLowerCase().includes('next')) {
    handleNextStep();
    await voiceService.speak('Moving to the next step');
  } else if (transcript.toLowerCase().includes('timer')) {
    const minutes = extractMinutes(transcript);
    if (minutes) {
      setTimeLeft(minutes * 60);
      await voiceService.speak(`Timer set for ${minutes} minutes`);
    }
  } else {
    // General question - ask Claude
    const response = await getCookingGuidance(recipe, currentStep, transcript);
    await voiceService.speak(response);
  }
};

function extractMinutes(text) {
  const match = text.match(/(\d+)\s*(minute|min)/i);
  return match ? parseInt(match[1]) : null;
}
```

## Comparison: Voice Agents vs Manual

| Feature | Voice Agents | Manual |
|---------|--------------|--------|
| Setup | Easier | More work |
| Control | Less | More |
| Latency | Lower | Higher |
| Flexibility | Medium | High |
| Recommended for | Hackathon | Production |

## My Recommendation for Hackathon

**Use Option 2 (Manual) because:**
- ✅ Voice Agents might be too new/experimental
- ✅ More control over the flow
- ✅ Easier to debug
- ✅ You already have Claude integration

**Simple Flow:**
```
User taps mic → Record 3 seconds → Stop → 
Transcribe with Deepgram → Process command → 
Generate response with Claude → Speak with Deepgram TTS
```

## Pricing

Deepgram pricing:
- **Nova-2 (STT)**: $0.0043/min
- **Aura (TTS)**: $0.015/1K characters
- **Free Credits**: $200 (enough for hackathon!)

For a 5-minute demo:
- STT: $0.02
- TTS: ~$0.30 (for ~20 responses)
- **Total: ~$0.32** ✅

## Quick Start Commands

```bash
# Backend
cd backend
npm install @deepgram/sdk

# Frontend
cd frontend  
npm install @deepgram/sdk

# Add to .env
echo "DEEPGRAM_API_KEY=your_key_here" >> backend/.env
```

## Testing

Test Deepgram API:
```bash
curl -X POST 'https://api.deepgram.com/v1/speak?model=aura-asteria-en' \
  -H "Authorization: Token YOUR_DEEPGRAM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"text": "Hello, I am your cooking assistant!"}' \
  --output test.mp3
```

Play test.mp3 to hear the voice!

## Next Steps

1. Get Deepgram API key
2. Choose Option 1 (Voice Agents) or Option 2 (Manual)
3. Implement backend endpoints
4. Update frontend voice handling
5. Test with simple commands
6. Expand to full conversation

Let me know which option you want to go with and I can provide more detailed code!

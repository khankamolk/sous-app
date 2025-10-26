# Vapi Voice Integration Guide

## Overview

Vapi handles the entire voice conversation flow, including:
- Speech-to-text (user speaks)
- LLM processing (understanding & responding)
- Text-to-speech (AI speaks back)
- Function calling (setting timers, navigation)

## Setup Steps

### 1. Create Vapi Account
- Go to https://vapi.ai
- Sign up and get API keys
- You'll get a Public Key and Private Key

### 2. Create Assistant in Vapi Dashboard

Navigate to Assistants → Create New Assistant

**Configuration:**

```json
{
  "name": "Cooking Assistant",
  "model": {
    "provider": "anthropic",
    "model": "claude-3-sonnet-20240229",
    "temperature": 0.7,
    "systemPrompt": "You are a helpful and encouraging cooking assistant. Guide users through recipes step-by-step. Be clear, patient, and supportive. Answer questions about ingredients, techniques, and timing. Keep responses concise for voice interaction."
  },
  "voice": {
    "provider": "11labs",
    "voiceId": "21m00Tcm4TlvDq8ikWAM"  // Choose from available voices
  },
  "firstMessage": "Hey! I'm your AI cooking assistant. I can see you're on step {{currentStep}} of {{totalSteps}}. Ready to start cooking?",
  "functions": [
    {
      "name": "setTimer",
      "description": "Set a cooking timer for the user",
      "parameters": {
        "type": "object",
        "properties": {
          "minutes": {
            "type": "number",
            "description": "Duration in minutes"
          },
          "label": {
            "type": "string",
            "description": "What the timer is for"
          }
        },
        "required": ["minutes"]
      }
    },
    {
      "name": "nextStep",
      "description": "Move to the next cooking step",
      "parameters": {
        "type": "object",
        "properties": {}
      }
    },
    {
      "name": "previousStep",
      "description": "Go back to the previous step",
      "parameters": {
        "type": "object",
        "properties": {}
      }
    },
    {
      "name": "repeatStep",
      "description": "Repeat the current step instructions",
      "parameters": {
        "type": "object",
        "properties": {}
      }
    }
  ]
}
```

### 3. Install Vapi SDK in Frontend

```bash
cd frontend
npm install @vapi-ai/react-native
# Also need these for audio permissions
npx expo install expo-av
```

### 4. Request Permissions (iOS/Android)

Add to `app.json`:

```json
{
  "expo": {
    "plugins": [
      [
        "expo-av",
        {
          "microphonePermission": "Allow AI Cooking Assistant to access your microphone for voice commands."
        }
      ]
    ]
  }
}
```

### 5. Update CookingSessionScreen.js

Replace the voice integration with actual Vapi code:

```javascript
import Vapi from '@vapi-ai/react-native';
import { Audio } from 'expo-av';

// At top of component
const vapi = new Vapi('YOUR_VAPI_PUBLIC_KEY');

// Inside component
useEffect(() => {
  // Request microphone permissions
  const requestPermissions = async () => {
    const { status } = await Audio.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Microphone access is required for voice assistant');
    }
  };
  requestPermissions();

  // Set up Vapi event listeners
  vapi.on('call-start', () => {
    console.log('Call started');
    setIsVoiceActive(true);
  });

  vapi.on('call-end', () => {
    console.log('Call ended');
    setIsVoiceActive(false);
  });

  vapi.on('speech-start', () => {
    console.log('User started speaking');
  });

  vapi.on('speech-end', () => {
    console.log('User stopped speaking');
  });

  vapi.on('function-call', (functionCall) => {
    console.log('Function called:', functionCall);
    handleFunctionCall(functionCall);
  });

  vapi.on('error', (error) => {
    console.error('Vapi error:', error);
    Alert.alert('Voice Error', 'Something went wrong with the voice assistant');
  });

  return () => {
    vapi.stop();
  };
}, []);

// Handle function calls from Vapi
const handleFunctionCall = (functionCall) => {
  const { name, parameters } = functionCall;

  switch (name) {
    case 'setTimer':
      const { minutes, label } = parameters;
      setTimeLeft(minutes * 60);
      Alert.alert('Timer Set', `${minutes} minutes for ${label || 'cooking'}`);
      break;

    case 'nextStep':
      handleNextStep();
      break;

    case 'previousStep':
      handlePreviousStep();
      break;

    case 'repeatStep':
      // Vapi will automatically speak the current step again
      break;

    default:
      console.log('Unknown function:', name);
  }
};

// Toggle voice assistant
const toggleVoiceAssistant = async () => {
  if (!isVoiceActive) {
    try {
      // Build context for the assistant
      const context = {
        recipeName: recipe.title,
        currentStep: currentStep,
        totalSteps: recipe.steps.length,
        currentInstruction: currentStepData?.instruction,
        ingredients: recipe.ingredients.map(i => 
          `${i.amount} ${i.unit || ''} ${i.name}`.trim()
        ),
        allSteps: recipe.steps.map(s => s.instruction),
      };

      // Start Vapi call
      await vapi.start({
        assistantId: 'YOUR_ASSISTANT_ID', // From Vapi dashboard
        metadata: context,
      });

    } catch (error) {
      console.error('Failed to start voice:', error);
      Alert.alert('Error', 'Failed to start voice assistant');
    }
  } else {
    // Stop the call
    vapi.stop();
  }
};
```

### 6. Enhanced System Prompt

For better voice interaction, update your Vapi assistant's system prompt:

```
You are an enthusiastic and helpful cooking assistant guiding someone through making {{recipeName}}.

CONTEXT:
- Recipe: {{recipeName}}
- Current Step: {{currentStep}} of {{totalSteps}}
- Current Instruction: {{currentInstruction}}
- All Ingredients: {{ingredients}}

CONVERSATION STYLE:
- Keep responses SHORT and conversational (1-3 sentences)
- Be encouraging and positive
- Use casual language like you're cooking together
- If asked about timing, reference the recipe's suggested times
- For yes/no questions, give brief answers
- Proactively offer to set timers when relevant

CAPABILITIES:
- Answer questions about ingredients, techniques, and substitutions
- Set timers using the setTimer function
- Navigate steps using nextStep and previousStep functions
- Repeat instructions using repeatStep function

EXAMPLE INTERACTIONS:
User: "What's next?"
You: "Great! Next up, you'll need to preheat your oven to 350 degrees. Want me to set a timer once you're ready?"

User: "How long should I cook this?"
You: "The recipe suggests 25 minutes. Should I start a timer for that?"

User: "Can I use olive oil instead?"
You: "Absolutely! Olive oil works great as a substitute here. Same amount as called for."

Remember: Keep it natural, friendly, and concise!
```

### 7. Testing Voice Features

1. Start backend: `cd backend && npm run dev`
2. Start frontend: `cd frontend && npx expo start`
3. Open app on device (voice needs real device, not simulator)
4. Parse a recipe
5. Start cooking session
6. Tap the microphone button
7. Try commands like:
   - "What do I need for this step?"
   - "Set a timer for 10 minutes"
   - "Next step"
   - "Go back"
   - "How long should I cook this?"

### 8. Advanced Features

**Dynamic Context Updates:**

Update Vapi's context as user progresses:

```javascript
const updateVapiContext = (newStep) => {
  const newStepData = recipe.steps.find(s => s.stepNumber === newStep);
  
  vapi.send({
    type: 'add-message',
    message: {
      role: 'system',
      content: `User is now on step ${newStep}: ${newStepData?.instruction}`
    }
  });
};

// Call this in handleNextStep and handlePreviousStep
```

**Better Error Handling:**

```javascript
vapi.on('error', (error) => {
  if (error.message.includes('microphone')) {
    Alert.alert(
      'Microphone Access',
      'Please enable microphone access in your device settings',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open Settings', onPress: () => Linking.openSettings() }
      ]
    );
  } else {
    Alert.alert('Error', 'Voice assistant encountered an issue');
  }
});
```

**Visual Feedback:**

```javascript
const [isSpeaking, setIsSpeaking] = useState(false);

vapi.on('speech-start', () => setIsSpeaking(true));
vapi.on('speech-end', () => setIsSpeaking(false));

// In your UI
{isSpeaking && (
  <View style={styles.speakingIndicator}>
    <Text>🎤 Listening...</Text>
  </View>
)}
```

## Vapi Pricing

- Free tier: 10 minutes/month
- Paid: $0.05/minute
- For hackathon demo: Free tier is sufficient
- Production: Budget ~$0.05/minute * expected usage

## Alternative: Build Custom Voice

If Vapi doesn't work or you want more control:

```javascript
// Use Expo AV for recording
import { Audio } from 'expo-av';
import axios from 'axios';

// Record audio
const recording = new Audio.Recording();
await recording.prepareToRecordAsync(Audio.RECORDING_OPTIONS_PRESET_HIGH_QUALITY);
await recording.startAsync();

// Stop and get audio
await recording.stopAndUnloadAsync();
const uri = recording.getURI();

// Send to backend
const formData = new FormData();
formData.append('audio', {
  uri,
  type: 'audio/m4a',
  name: 'recording.m4a'
});

// Backend transcribes with Groq/Whisper
// Backend generates response with Claude
// Backend synthesizes speech with ElevenLabs/similar
// Play response audio
```

But Vapi is MUCH easier for a 48-hour hackathon!

## Troubleshooting

**"No microphone permission"**
- Check app.json has the expo-av plugin configured
- Check device settings allow microphone access
- Rebuild app: `npx expo prebuild --clean`

**"Vapi connection failed"**
- Check API keys are correct
- Check assistant ID is correct
- Verify internet connection
- Check Vapi dashboard for errors

**"Voice is too slow"**
- Use faster model (GPT-3.5 instead of GPT-4)
- Reduce max_tokens in model config
- Choose faster voice provider

**"Assistant doesn't understand context"**
- Make sure metadata is being passed correctly
- Check system prompt has template variables
- Use vapi.send() to add context mid-conversation

## Resources

- Vapi Docs: https://docs.vapi.ai
- Vapi Discord: Great for quick help
- Example apps: https://github.com/VapiAI/examples

# 🎤 Deepgram Voice Setup - Quick Start

## Why Deepgram Instead of Vapi?

- ✅ **$200 free credits** (vs Vapi's limited free tier)
- ✅ **Simpler integration** for hackathons
- ✅ **Fast transcription** (Nova-2 model)
- ✅ **High-quality TTS** (Aura voices)
- ✅ **Well-documented** APIs

## 5-Minute Setup

### 1. Get Deepgram API Key

```bash
# Go to: https://console.deepgram.com/signup
# Sign up for free account
# Get $200 in free credits!
# Copy your API key
```

### 2. Add to Backend

```bash
cd backend

# Add to .env file
echo "DEEPGRAM_API_KEY=your_key_here" >> .env

# Install Deepgram SDK
npm install @deepgram/sdk

# Start server
npm run dev
```

### 3. Test Voice Endpoint

```bash
# Test TTS (text-to-speech)
curl -X POST http://localhost:3000/api/voice/speak \
  -H "Content-Type: application/json" \
  -d '{"text":"Hello, I am your cooking assistant!"}' \
  --output test.mp3

# Play the audio file
open test.mp3  # Mac
# Or just double-click test.mp3
```

If you hear a voice, it's working! 🎉

## How It Works

### Simple Flow

```
User taps mic button
        ↓
Record 3 seconds of audio
        ↓
Send to backend → Deepgram transcribes
        ↓
Process command (next step, timer, question)
        ↓
Generate response with Claude
        ↓
Deepgram TTS → Play audio
```

### What's Already Implemented

✅ **Backend:**
- `/api/voice/transcribe` - Audio → Text
- `/api/voice/speak` - Text → Audio
- `/api/voice/process-command` - Smart command handling

✅ **Frontend:**
- VoiceService class (recording, transcription, TTS)
- Integrated into CookingSessionScreen
- Microphone button ready to use

## Testing Voice Features

### 1. Start Backend
```bash
cd backend
npm run dev
```

### 2. Start Frontend
```bash
cd frontend
npm start
```

### 3. Use Voice Commands

Tap the microphone button and say:

- **"Next step"** → Moves to next step
- **"Previous step"** → Goes back
- **"Set timer for 5 minutes"** → Sets timer
- **"Repeat that"** → Repeats current step
- **"What do I need?"** → Lists ingredients for step
- **Any cooking question** → Gets answer from Claude

## Voice Options

Different voices available (change in voiceService.js):

**Female voices:**
- `aura-asteria-en` - Warm, friendly (default)
- `aura-luna-en` - Calm, clear
- `aura-stella-en` - Energetic

**Male voices:**
- `aura-orion-en` - Deep, confident
- `aura-arcas-en` - Friendly
- `aura-perseus-en` - Clear

## Troubleshooting

### "Microphone permission denied"
```bash
# iOS: Settings → Privacy → Microphone → Expo Go → Enable
# Android: Settings → Apps → Expo Go → Permissions → Microphone → Allow
```

### "Transcription failed"
- Check Deepgram API key in backend/.env
- Verify backend is running
- Check console logs for errors

### "No sound plays"
- Check device volume
- Try different voice model
- Verify TTS endpoint works (curl test above)

### "Recording doesn't start"
- Make sure you're on a real device (not simulator for mic)
- Check microphone permissions
- Restart Expo app

## Cost Estimate

Deepgram pricing for hackathon:
- **STT (Speech-to-Text)**: $0.0043/minute
- **TTS (Text-to-Speech)**: $0.015/1K characters

For 5-minute demo:
- 20 voice commands (~2 min total): $0.01
- 20 responses (~2K characters): $0.03
- **Total: ~$0.04** ✅

Your $200 free credits = ~5,000 demos!

## Advanced: Customize Voice Behavior

Edit `backend/src/routes/voice.js` to add custom commands:

```javascript
// Add in process-command endpoint
else if (lowerTranscript.includes('substitute')) {
  // Handle ingredient substitution
  const ingredient = extractIngredient(transcript);
  responseText = `You can substitute ${ingredient} with...`;
}
```

## Demo Tips

### For Best Results:
1. ✅ Speak clearly and at normal pace
2. ✅ Wait for voice button to turn green
3. ✅ Keep commands simple ("next step" not "please go to next step")
4. ✅ Test in quiet environment
5. ✅ Have backup manual controls

### For Demo Day:
1. **Show it working** - Don't just talk about it
2. **Use simple commands** - "Next step", "Set timer"
3. **Have fallback** - If voice fails, show manual mode
4. **Emphasize hands-free** - "Imagine cooking with messy hands"

## Files Changed from Vapi Version

If you're updating from the Vapi version:

**Backend:**
- ✅ Added `src/services/deepgramService.js`
- ✅ Added `src/routes/voice.js`
- ✅ Updated `src/index.js` (voice routes)
- ✅ Updated `package.json` (Deepgram SDK)

**Frontend:**
- ✅ Added `src/services/voiceService.js`
- ✅ Updated `src/screens/CookingSessionScreen.js`

**Config:**
- ✅ Updated `backend/.env.example`

## Next Steps

1. ✅ Get Deepgram API key
2. ✅ Test voice endpoints
3. ✅ Try voice commands in app
4. ✅ Customize responses
5. ✅ Practice demo!

## Resources

- Deepgram Console: https://console.deepgram.com
- Deepgram Docs: https://developers.deepgram.com
- Voice Models: https://developers.deepgram.com/docs/tts-models
- STT Models: https://developers.deepgram.com/docs/models-languages

---

**You're all set! The voice integration is ready to go.** 🎤🚀

Just add your Deepgram API key and start testing!

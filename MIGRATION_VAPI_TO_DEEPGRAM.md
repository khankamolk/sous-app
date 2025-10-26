# 🔄 Migration: Vapi → Deepgram

## TL;DR

✅ **Replaced Vapi with Deepgram** for voice features  
✅ **Reason:** $200 free credits vs limited free tier  
✅ **Setup time:** 5 minutes  
✅ **Code status:** Already implemented for you!

## What You Need To Do

### 1. Get Deepgram API Key (2 min)
```
1. Visit: https://console.deepgram.com/signup
2. Sign up (free)
3. Get $200 credits automatically
4. Copy your API key
```

### 2. Install & Configure (2 min)
```bash
cd backend
npm install @deepgram/sdk
echo "DEEPGRAM_API_KEY=your_key_here" >> .env
npm run dev
```

### 3. Test (1 min)
```bash
cd frontend
npm start
# Open on device, tap mic button, say "next step"
```

Done! 🎉

## What Changed Under the Hood

### New Backend Files
- ✅ `backend/src/services/deepgramService.js`
- ✅ `backend/src/routes/voice.js`

### Updated Files
- ✅ `backend/src/index.js` (added voice routes)
- ✅ `backend/package.json` (added Deepgram SDK)
- ✅ `frontend/src/screens/CookingSessionScreen.js` (new voice logic)
- ✅ `frontend/src/services/voiceService.js` (NEW file)

## New API Endpoints

```
POST /api/voice/transcribe       - STT (Speech-to-Text)
POST /api/voice/speak            - TTS (Text-to-Speech)
POST /api/voice/process-command  - Process voice commands
GET  /api/voice/voices           - List available voices
```

## Voice Commands

Users can say:
- "Next step"
- "Previous step"
- "Repeat that"
- "Set timer for 10 minutes"
- Any cooking question

## Read More

- **DEEPGRAM_QUICKSTART.md** - 5-minute setup guide
- **DEEPGRAM_INTEGRATION.md** - Detailed technical docs

---

**Bottom line:** Just get a Deepgram API key and you're ready to go! The code is already done.

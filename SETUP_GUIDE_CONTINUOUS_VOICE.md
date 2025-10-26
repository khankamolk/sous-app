# 🚀 Complete Setup Guide - Continuous Voice + RAG Agent

## 📋 What's New in This Version

### ✨ Major Features
1. **🎤 Continuous Voice Session** - Hands-free cooking with constant listening
2. **🤖 Single RAG Agent** - Intelligent responses using GPT-4 + vector search
3. **🔄 Auto Step Introduction** - AI announces each step automatically
4. **⏰ 5-Minute Check-ins** - AI checks if you need help after silence
5. **🧠 Context-Aware** - Knows your recipe and current step

### 🔧 Technical Stack
- **Frontend**: React Native (Expo) with continuous audio recording
- **Backend**: Express.js API with Deepgram integration  
- **AI Agent**: Python RAG agent with GPT-4 + FAISS vector database
- **Voice**: Deepgram STT + TTS ($200 free credits)

---

## 🎯 Quick Start (3 Steps)

### Step 1: Setup Python RAG Agent (5 min)

```bash
# Navigate to agents directory
cd agents

# Install Python dependencies
pip install -r requirements.txt

# Edit rag_agent.py - Add your OpenAI API key
# Line 12: OPENAI_API_KEY = "your-openai-api-key-here"

# Start the agent
python rag_agent.py
```

**Expected output:**
```
============================================================
🤖 Cooking RAG Agent Started
📍 Address: agent1q2kxet3vh0scsf0sm7y2eczzt03cjyyqyd5xmrf8s6kgz34ap3wv20esr6q
🌐 Endpoint: http://localhost:8001/submit
🧠 AI Model: GPT-4 with FAISS vector search
============================================================
✅ Initialized cooking knowledge base with basic techniques and tips
```

**Keep this terminal open!**

### Step 2: Setup Backend (3 min)

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env - Add your API keys:
# ANTHROPIC_API_KEY=your_key
# DEEPGRAM_API_KEY=your_key

# Start backend
npm run dev
```

**Expected output:**
```
🚀 Server running on http://localhost:3000
📝 Health check: http://localhost:3000/health
```

**Keep this terminal open!**

### Step 3: Setup Frontend (2 min)

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start Expo
npm start
```

**Scan QR code with Expo Go app on your phone**

---

## 🎮 How to Use

### 1. Parse a Recipe
- Open app
- Enter a recipe URL (e.g., from AllRecipes, Food Network)
- Tap "Parse Recipe"
- Wait for Claude to extract the recipe

### 2. Start Cooking Session
- Tap "Start Cooking"
- **Grant microphone permission when prompted**
- AI will introduce the recipe and first step

### 3. Hands-Free Cooking! 🎉
```
AI: "Let's make Pasta Carbonara. This recipe has 5 steps. 
     Step 1: Bring a large pot of salted water to a boil. 
     Let me know when you're done or if you have questions."

[🎤 Continuous listening activated]

You: "I'm done"
AI: "Great! Step 2: Cook the pasta until al dente..."

You: "Can I use olive oil instead of butter?"
AI: "Yes, you can substitute butter with olive oil..."

You: "What's al dente?"
AI: "Al dente means the pasta is cooked but still firm to the bite..."

[After 5 minutes of silence]
AI: "Everything going okay? Need any help?"

You: "All good!"
AI: "Great! Let me know if you need anything."
```

---

## 🗣️ Voice Commands

### Navigation
- "I'm done" / "I'm finished" → Next step
- "Next step" / "Move on" → Next step
- "Go back" / "Previous step" → Previous step
- "Repeat that" → Repeat current step

### Questions (Powered by RAG Agent)
- "Can I substitute [ingredient]?"
- "How do I [technique]?" (e.g., "How do I dice an onion?")
- "What ingredients do I need?"
- "How long should this cook?"
- "What recipes do you have?"

### The AI Responds Intelligently
- ✅ Substitution questions → Lists alternatives
- ✅ Technique questions → Step-by-step instructions
- ✅ Timing questions → Provides cooking times
- ✅ General questions → Context-aware advice
- ❌ Navigation commands → Handled, doesn't speak

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     React Native App                         │
│            (Continuous 3-second audio recording)            │
└────────────┬────────────────────────────────────────────────┘
             │
             ↓ HTTP (transcript)
┌─────────────────────────────────────────────────────────────┐
│                    Express.js Backend                        │
│  • Receives transcript                                      │
│  • Routes to RAG agent                                      │
│  • Returns AI response                                      │
└────────────┬────────────────────────────────────────────────┘
             │
             ↓ HTTP POST to localhost:8001
┌─────────────────────────────────────────────────────────────┐
│                   Python RAG Agent                           │
│  • Vector search (FAISS)                                    │
│  • GPT-4 response generation                                │
│  • Recipe indexing                                          │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔧 Configuration

### API Keys Needed

| Service | Purpose | Where to Get | Cost |
|---------|---------|--------------|------|
| OpenAI | RAG agent (GPT-4) | https://platform.openai.com | ~$0.03/query |
| Anthropic | Recipe parsing | https://console.anthropic.com | Free tier OK |
| Deepgram | Voice (STT + TTS) | https://console.deepgram.com | $200 free credits |

### Backend `.env`
```bash
PORT=3000
ANTHROPIC_API_KEY=sk-ant-...
DEEPGRAM_API_KEY=...
GROQ_API_KEY=... (optional, for faster parsing)
```

### Python Agent
```python
# agents/rag_agent.py, line 12
OPENAI_API_KEY = "sk-..."  # Your OpenAI API key
```

---

## 🧪 Testing

### Test 1: RAG Agent Direct
```bash
curl -X POST http://localhost:8001/submit \
  -H "Content-Type: application/json" \
  -d '{
    "action": "query",
    "query": "How do I dice an onion?",
    "recipe_context": null,
    "current_step": null
  }'
```

**Expected response:**
```json
{
  "success": true,
  "response": "To dice an onion: halve it, make horizontal cuts...",
  "should_respond": true
}
```

### Test 2: Backend API
```bash
curl -X POST http://localhost:3000/api/voice/process-command \
  -H "Content-Type: application/json" \
  -d '{
    "transcript": "Can I substitute butter?",
    "recipe": {"title": "Test Recipe"},
    "currentStep": 1
  }'
```

### Test 3: Full App Flow
1. Open app on phone
2. Parse any recipe
3. Start cooking
4. Say: "Can I use olive oil?"
5. Wait for AI response
6. Say: "I'm done"
7. Should move to next step

---

## 🐛 Troubleshooting

### "RAG Agent not responding"
**Problem**: Backend can't reach Python agent

**Solution**:
```bash
# Check if agent is running
curl http://localhost:8001/submit

# Restart agent
cd agents
python rag_agent.py
```

### "Microphone permission denied"
**Problem**: Expo doesn't have mic access

**Solution**:
1. iOS: Settings → Privacy → Microphone → Expo Go → Enable
2. Android: Settings → Apps → Expo Go → Permissions → Microphone → Allow
3. Must test on **real device** (simulator doesn't support microphone)

### "OpenAI API error"
**Problem**: Missing or invalid OpenAI API key

**Solution**:
```bash
# Edit agents/rag_agent.py
# Line 12: OPENAI_API_KEY = "sk-..."

# Verify key at https://platform.openai.com/api-keys
```

### "Voice not transcribing"
**Problem**: Deepgram API issue

**Solution**:
```bash
# Check Deepgram key in backend/.env
# Test directly:
curl -X POST http://localhost:3000/api/voice/speak \
  -H "Content-Type: application/json" \
  -d '{"text":"Test"}' \
  --output test.mp3

open test.mp3  # Should play audio
```

### "AI keeps asking same question"
**Problem**: Not detecting "I'm done"

**Solution**:
- Speak clearly: "I'm done" or "I'm finished"
- Alternative: Use manual "Next" button
- Check backend logs for transcript

---

## 💡 Pro Tips

### For Best Voice Recognition
1. ✅ Speak at normal pace (not too fast/slow)
2. ✅ Wait for the beep/indication before speaking
3. ✅ Keep questions concise
4. ✅ Quiet environment helps
5. ✅ Say "I'm done" clearly to advance

### For Better AI Responses
1. ✅ Be specific: "Can I use olive oil instead of butter?" > "Substitution?"
2. ✅ Context matters: The agent knows your current recipe & step
3. ✅ Ask follow-ups: "Why?" "How?" "What else?"

### Demo Day Strategy
1. 🎯 **Show hands-free cooking** - Don't touch phone during demo
2. 🎯 **Use voice for everything** - Next step, questions, substitutions
3. 🎯 **Highlight AI intelligence** - Show it remembers context
4. 🎯 **Have fallback** - Manual buttons if voice fails
5. 🎯 **Prepare backup** - Pre-parsed recipe in case parsing fails

---

## 📊 Performance

### Typical Latency
- **Voice transcription**: 1-2 seconds
- **RAG query + response**: 2-4 seconds
- **TTS generation**: 0.5-1 second
- **Total**: ~4-7 seconds per interaction

### Cost Per Cooking Session (30 min)
- Deepgram STT: ~$0.13 (30 min recording)
- Deepgram TTS: ~$0.10 (20 responses)
- OpenAI GPT-4: ~$0.60 (20 queries)
- **Total**: ~$0.83 per session

With your free credits:
- Deepgram $200 = ~240 sessions
- Very affordable for hackathon! ✅

---

## 🚀 Next Steps

### Enhancements You Could Add
1. **User profiles** - Remember preferences across sessions
2. **Recipe ratings** - Rate recipes after cooking
3. **Shopping list** - Generate from recipe ingredients
4. **Cooking history** - Track what you've made
5. **Recipe recommendations** - Based on ingredients you have
6. **Multi-language** - Support other languages
7. **Video integration** - Show technique videos

### Production Readiness
- [ ] Add authentication
- [ ] Use vector database (Pinecone, Weaviate)
- [ ] Add error recovery
- [ ] Implement caching
- [ ] Add analytics
- [ ] Deploy to cloud

---

## 📚 Documentation Files

- `SETUP_GUIDE.md` (this file) - Complete setup instructions
- `CONTINUOUS_VOICE_GUIDE.md` - Voice implementation details
- `RAG_AGENT_GUIDE.md` - RAG agent architecture
- `API_REFERENCE.md` - All API endpoints
- `DEMO_SCRIPT.md` - Presentation guide

---

## 🎉 You're Ready!

Your AI cooking assistant with continuous voice is ready to go!

**Start all three terminals:**
1. `python agents/rag_agent.py`
2. `npm run dev` (in backend/)
3. `npm start` (in frontend/)

**Then on your phone:**
1. Open Expo Go
2. Scan QR code
3. Parse a recipe
4. Start cooking
5. Enjoy hands-free cooking! 🎤🍳

Questions? Check the troubleshooting section or read the detailed guides in the docs folder.

**Good luck with your hackathon!** 🚀

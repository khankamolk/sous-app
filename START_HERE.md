# 🚀 START HERE - Quick Setup

## What You Have

A complete **AI Cooking Assistant** with:
- 🎤 **Continuous voice interaction** (hands-free cooking)
- 🤖 **Smart RAG agent** (GPT-4 powered responses)
- 📱 **React Native mobile app**
- 🧠 **Context-aware** (remembers your recipe & step)

## 3-Step Setup (10 Minutes)

### ⚡ Step 1: Python RAG Agent

```bash
cd agents
pip install -r requirements.txt
```

**Edit `rag_agent.py` line 12:**
```python
OPENAI_API_KEY = "sk-..."  # Add your OpenAI key
```

**Start it:**
```bash
python rag_agent.py
```

✅ **Keep this terminal open!**

---

### ⚡ Step 2: Backend

```bash
cd backend
npm install
```

**Create `.env` file:**
```bash
cp .env.example .env
```

**Edit `.env` - add these keys:**
```bash
ANTHROPIC_API_KEY=sk-ant-...  # For recipe parsing
DEEPGRAM_API_KEY=...          # For voice
```

**Start it:**
```bash
npm run dev
```

✅ **Keep this terminal open!**

---

### ⚡ Step 3: Mobile App

```bash
cd frontend
npm install
npm start
```

**On your phone:**
1. Install "Expo Go" app
2. Scan the QR code
3. Grant microphone permission

✅ **Done!**

---

## 🎮 How to Use

1. **Parse a recipe** - Enter any recipe URL
2. **Start cooking** - Tap "Start Cooking"
3. **Talk naturally** - Just speak, no buttons!

### Example conversation:
```
AI: "Let's make Pasta Carbonara. Step 1: Boil water..."

You: "I'm done"
AI: "Step 2: Cook pasta..."

You: "Can I use olive oil?"
AI: "Yes, you can substitute..."

You: "What's next?"
AI: "Beat the eggs with cheese..."
```

---

## 📋 API Keys Needed

| Service | Purpose | Get Key | Cost |
|---------|---------|---------|------|
| OpenAI | RAG agent | https://platform.openai.com | ~$0.03/query |
| Anthropic | Recipe parsing | https://console.anthropic.com | Free tier OK |
| Deepgram | Voice | https://console.deepgram.com | $200 free |

---

## 🐛 Troubleshooting

### "RAG agent not responding"
```bash
# Check if running:
curl http://localhost:8001/submit

# Restart:
cd agents && python rag_agent.py
```

### "Microphone permission denied"
- Must use **real device** (not simulator)
- Settings → Apps → Expo Go → Permissions → Microphone → Allow

### "OpenAI API error"
- Check key in `agents/rag_agent.py` line 12
- Verify at: https://platform.openai.com/api-keys

---

## 📚 More Info

- **Full setup:** `SETUP_GUIDE_CONTINUOUS_VOICE.md`
- **Features:** `README_CONTINUOUS_VOICE.md`
- **Agent details:** `agents/README.md`

---

## ✅ Quick Test

After starting all 3 terminals:

```bash
# Test RAG agent
curl -X POST http://localhost:8001/submit \
  -H "Content-Type: application/json" \
  -d '{"action":"query","query":"How do I dice an onion?"}'

# Test backend
curl http://localhost:3000/health

# Test voice
curl -X POST http://localhost:3000/api/voice/speak \
  -H "Content-Type: application/json" \
  -d '{"text":"Testing voice"}' --output test.mp3
```

---

## 🎯 What Makes This Cool

1. **Truly hands-free** - No button pressing while cooking
2. **Smart AI** - Uses vector search + GPT-4 for intelligent responses
3. **Context-aware** - Knows what you're cooking and where you are
4. **Proactive** - Checks in if you're quiet for 5 minutes
5. **Learning** - Indexes every recipe you parse

---

## 🏁 Ready?

**Terminal 1:**
```bash
cd agents && python rag_agent.py
```

**Terminal 2:**
```bash
cd backend && npm run dev
```

**Terminal 3:**
```bash
cd frontend && npm start
```

**Then scan QR code and start cooking!** 🍳🎤

---

**Questions? Check `SETUP_GUIDE_CONTINUOUS_VOICE.md` for detailed help!**

# 🍳 AI Cooking Assistant - Continuous Voice Edition

An intelligent, hands-free cooking assistant powered by AI that guides you through recipes using continuous voice interaction.

## 🎯 What Makes This Special

- 🎤 **Continuous Voice** - Talk naturally, no button pressing
- 🤖 **Smart AI Agent** - RAG-powered responses using GPT-4
- 🔄 **Context-Aware** - Remembers your recipe and current step
- ⏰ **Proactive Check-ins** - AI asks if you need help after 5 minutes
- 🧠 **Learning System** - Indexes every recipe you cook
- 🙌 **Truly Hands-Free** - Perfect for messy hands while cooking

## 🚀 Quick Start (10 Minutes)

### 1. Python RAG Agent (5 min)
```bash
cd agents
pip install -r requirements.txt
# Edit rag_agent.py - Add your OpenAI API key on line 12
python rag_agent.py
```

### 2. Backend API (3 min)
```bash
cd backend
npm install
cp .env.example .env
# Edit .env - Add ANTHROPIC_API_KEY and DEEPGRAM_API_KEY
npm run dev
```

### 3. Mobile App (2 min)
```bash
cd frontend
npm install
npm start
# Scan QR code with Expo Go app
```

**📖 Full setup guide:** `SETUP_GUIDE_CONTINUOUS_VOICE.md`

## 🎮 How It Works

### The Experience

```
You: *Opens app and parses recipe*
    ↓
AI: "Let's make Pasta Carbonara. This recipe has 5 steps. 
     Step 1: Bring a large pot of salted water to a boil. 
     Let me know when you're done or if you have questions."

[🎤 Continuous listening activated - no touching phone!]

You: "I'm done"
AI: "Great! Step 2: Cook the pasta until al dente..."

You: "What's al dente?"
AI: "Al dente means the pasta is cooked but still firm to the bite..."

You: "Can I use olive oil instead of butter?"
AI: "Yes, you can substitute butter with olive oil..."

[5 minutes of silence]
AI: "Everything going okay? Need any help?"

You: "All good!"
AI: "Great! Let me know if you need anything."
```

### The Architecture

```
┌─────────────────────────────────────────────────────────┐
│              React Native Mobile App                    │
│  • Continuous 3-sec audio recording                    │
│  • Deepgram transcription                              │
│  • Deepgram text-to-speech                             │
└────────────────┬────────────────────────────────────────┘
                 │ HTTP
┌────────────────▼────────────────────────────────────────┐
│              Express.js Backend (Node.js)              │
│  • Recipe parsing (Claude)                             │
│  • Voice command routing                               │
│  • API orchestration                                   │
└────────────────┬────────────────────────────────────────┘
                 │ HTTP POST
┌────────────────▼────────────────────────────────────────┐
│         Python RAG Agent (Fetch.ai + GPT-4)            │
│  • FAISS vector database                               │
│  • Semantic search                                     │
│  • Context-aware AI responses                          │
│  • Recipe knowledge base                               │
└─────────────────────────────────────────────────────────┘
```

## ✨ Key Features

### 🎤 Continuous Voice Interaction
- No buttons to press - just speak naturally
- Automatic speech detection
- Background listening during cooking
- Hands completely free for cooking

### 🤖 Intelligent RAG Agent
- **Vector Search**: Finds relevant cooking info instantly
- **GPT-4 Powered**: Natural, context-aware responses
- **Knowledge Base**: Pre-loaded with cooking techniques
- **Learning**: Indexes every recipe you parse

### 🍳 Cooking Features
- **Step-by-step guidance**: AI reads each step aloud
- **Ingredient substitutions**: "Can I use X instead of Y?"
- **Technique help**: "How do I dice an onion?"
- **Timing advice**: "How long should this cook?"
- **Recipe search**: "What recipes do you have with chicken?"

### ⏰ Smart Interactions
- **Proactive check-ins**: AI asks if you need help after 5 min of silence
- **Intent detection**: Knows when to advance to next step
- **Context awareness**: Remembers what you're cooking

## 🗣️ Voice Commands

| Say This | What Happens |
|----------|--------------|
| "I'm done" | Moves to next step |
| "Next step" | Moves forward |
| "Go back" | Returns to previous step |
| "Repeat that" | Repeats current instruction |
| "Can I substitute butter?" | Gets alternatives from RAG agent |
| "How do I dice an onion?" | Gets technique instructions |
| "What ingredients do I need?" | Lists ingredients for current step |

## 🛠️ Tech Stack

### Frontend
- React Native (Expo)
- expo-av (Audio recording)
- Axios (HTTP requests)

### Backend
- Express.js
- Deepgram SDK (Voice)
- Anthropic Claude (Recipe parsing)
- Node-fetch (Agent communication)

### AI Agent
- Python 3.8+
- Fetch.ai uAgents
- LangChain + OpenAI GPT-4
- FAISS vector database
- BeautifulSoup4 (web scraping)

### APIs Used
- **Deepgram**: Speech-to-text + Text-to-speech ($200 free credits)
- **OpenAI**: GPT-4 for intelligent responses
- **Anthropic**: Claude for recipe parsing

## 📊 Performance & Cost

### Latency
- Voice transcription: 1-2 seconds
- AI response generation: 2-4 seconds
- Text-to-speech: 0.5-1 second
- **Total interaction: ~4-7 seconds**

### Cost Per 30-Minute Cooking Session
- Deepgram STT: $0.13
- Deepgram TTS: $0.10
- OpenAI GPT-4: $0.60
- **Total: ~$0.83 per session**

With free credits: **$200 = ~240 cooking sessions!**

## 📁 Project Structure

```
cooking-assistant-app/
├── agents/                    # Python RAG agent
│   ├── rag_agent.py          # Main agent code
│   ├── requirements.txt      # Python dependencies
│   └── README.md             # Agent documentation
│
├── backend/                   # Express.js API
│   ├── src/
│   │   ├── routes/           # API endpoints
│   │   ├── services/         # Business logic
│   │   └── index.js          # Server entry
│   ├── package.json
│   └── .env.example
│
├── frontend/                  # React Native app
│   ├── src/
│   │   ├── screens/          # UI screens
│   │   ├── services/         # API clients
│   │   └── constants/        # Theme, config
│   ├── package.json
│   └── app.json
│
└── docs/                      # Documentation
    ├── SETUP_GUIDE_CONTINUOUS_VOICE.md  ⭐ Start here
    ├── RAG_AGENT_GUIDE.md
    └── API_REFERENCE.md
```

## 🎯 Use Cases

### Perfect For
- 👨‍🍳 **Home cooks** who want hands-free guidance
- 🎓 **Learning cooks** who have questions
- 🏃 **Busy people** who need efficiency
- 🍝 **Recipe explorers** trying new cuisines

### Especially Useful When
- Hands are dirty/wet from cooking
- Following complex techniques
- Need ingredient substitutions
- Cooking unfamiliar recipes
- Want to learn as you cook

## 🚀 Deployment

### For Hackathon (Current Setup)
- ✅ Python agent runs locally
- ✅ Backend on localhost
- ✅ Frontend via Expo

### For Production
- Use Pinecone/Weaviate for vector DB
- Deploy Python agent to AWS Lambda
- Deploy backend to Vercel/Railway
- Build standalone React Native app
- Add user authentication
- Add recipe sharing features

## 🤝 Contributing

Potential enhancements:
- [ ] Multi-language support
- [ ] Recipe video integration
- [ ] Shopping list generation
- [ ] Cooking history tracking
- [ ] Social features (share recipes)
- [ ] Offline mode
- [ ] Smart home integration

## 📝 License

MIT License - Feel free to use for your projects!

## 🆘 Need Help?

1. **Setup issues?** Read `SETUP_GUIDE_CONTINUOUS_VOICE.md`
2. **Voice not working?** Check `agents/README.md`
3. **API errors?** See troubleshooting in setup guide
4. **General questions?** Check documentation files

## 🎉 Credits

Built with:
- [Anthropic Claude](https://anthropic.com) - Recipe parsing
- [Deepgram](https://deepgram.com) - Voice AI
- [OpenAI GPT-4](https://openai.com) - Intelligent responses
- [Fetch.ai](https://fetch.ai) - Agent framework
- [LangChain](https://langchain.com) - LLM orchestration

---

## 🏁 Ready to Cook?

```bash
# Terminal 1: Start RAG Agent
cd agents && python rag_agent.py

# Terminal 2: Start Backend
cd backend && npm run dev

# Terminal 3: Start Frontend
cd frontend && npm start
```

**Then on your phone:**
1. Open Expo Go app
2. Scan the QR code
3. Parse a recipe
4. Start cooking with voice! 🎤🍳

**Happy Cooking!** 👨‍🍳✨

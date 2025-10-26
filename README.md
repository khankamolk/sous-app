# 🍳 AI Cooking Assistant

> Transform any recipe URL into an interactive, voice-guided cooking experience

A mobile app that intelligently parses recipes from URLs (blogs, YouTube, TikTok) and provides hands-free, AI-powered voice guidance while you cook.

## ✨ Features

- **🔗 Universal Recipe Parsing**: Paste any recipe URL - blog posts, YouTube videos, or TikTok recipes
- **🤖 AI-Powered Structuring**: Claude automatically extracts ingredients, steps, and timing
- **🗣️ Voice-Guided Cooking**: Hands-free cooking with conversational AI assistance
- **⏱️ Smart Timer Management**: Set timers via voice commands
- **💬 Contextual Q&A**: Ask questions about ingredients, techniques, or substitutions
- **📱 Clean Mobile UI**: Intuitive step-by-step interface optimized for cooking

## 🎥 Demo

[Insert demo video/gif here]

## 🏗️ Architecture

```
┌─────────────┐
│   User      │
│   (Mobile)  │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────┐
│  React Native Frontend      │
│  ├─ Home (URL Input)       │
│  ├─ Recipe Detail          │
│  └─ Cooking Session        │
└──────┬──────────────────────┘
       │
       ▼
┌─────────────────────────────┐
│  Express.js Backend         │
│  ├─ Recipe Parser           │
│  ├─ Web Scraper            │
│  └─ API Routes             │
└──────┬──────────────────────┘
       │
       ├───────────────┐─────────────┐
       ▼               ▼             ▼
┌──────────┐    ┌──────────┐  ┌──────────┐
│ Anthropic│    │   Groq   │  │   Vapi   │
│  Claude  │    │  (Fast   │  │  (Voice) │
│ (Parsing)│    │Inference)│  │          │
└──────────┘    └──────────┘  └──────────┘
```

## 🛠️ Tech Stack

### Frontend
- **React Native (Expo)**: Cross-platform mobile development
- **React Navigation**: Screen navigation
- **Axios**: API communication

### Backend
- **Node.js + Express**: REST API server
- **Axios**: Web scraping

### AI Services
- **Anthropic Claude Sonnet 4**: Recipe parsing & conversational AI
- **Groq**: Ultra-fast LLM inference (optional)
- **Vapi**: Voice interface orchestration (STT + TTS + LLM)

## 📁 Project Structure

```
cooking-assistant-app/
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   └── recipe.js          # API endpoints
│   │   ├── services/
│   │   │   └── recipeParser.js    # Claude integration
│   │   ├── utils/
│   │   │   └── webScraper.js      # Content fetching
│   │   ├── types/
│   │   │   └── recipe.js          # Type definitions
│   │   └── index.js               # Server entry
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── screens/
│   │   │   ├── HomeScreen.js           # URL input
│   │   │   ├── RecipeDetailScreen.js   # Recipe display
│   │   │   └── CookingSessionScreen.js # Active cooking
│   │   ├── navigation/
│   │   │   └── index.js                # Navigation setup
│   │   ├── services/
│   │   │   └── api.js                  # Backend API calls
│   │   └── constants/
│   │       └── theme.js                # Colors, fonts, spacing
│   ├── App.js
│   ├── app.json
│   └── package.json
│
├── README.md                    # This file
├── SETUP_GUIDE.md              # Detailed setup instructions
├── VAPI_INTEGRATION.md         # Voice integration guide
├── VIDEO_PARSING.md            # YouTube/TikTok parsing
├── DEMO_SCRIPT.md              # Presentation guide
└── HACKATHON_CHECKLIST.md      # Hour-by-hour checklist
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- iOS Simulator (Mac) or Android Emulator
- Expo Go app (for testing on real device)

### 1. Get API Keys

- **Anthropic**: https://console.anthropic.com → API Keys
- **Groq** (optional): https://console.groq.com → API Keys  
- **Vapi**: https://vapi.ai → Dashboard → API Keys

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env and add your API keys
npm run dev
```

Server should start on `http://localhost:3000`

### 3. Frontend Setup

```bash
cd frontend
npm install
npx expo start
```

- Press `i` for iOS simulator
- Press `a` for Android emulator
- Scan QR code with Expo Go app on your phone

### 4. Test It Out

1. Open app
2. Paste example URL: `https://www.allrecipes.com/recipe/23600/worlds-best-lasagna/`
3. Click "Parse Recipe"
4. View the structured recipe
5. Start Cooking Session
6. Test voice features (requires Vapi setup)

## 📚 Documentation

- **[Setup Guide](SETUP_GUIDE.md)**: Comprehensive setup with troubleshooting
- **[Vapi Integration](VAPI_INTEGRATION.md)**: Voice feature implementation
- **[Video Parsing](VIDEO_PARSING.md)**: YouTube & TikTok recipe extraction
- **[Demo Script](DEMO_SCRIPT.md)**: Hackathon presentation guide
- **[Checklist](HACKATHON_CHECKLIST.md)**: Hour-by-hour build plan

## 🎯 48-Hour Build Plan

Perfect for hackathons! Follow this timeline:

- **Hours 0-8**: Core recipe parsing from blog URLs ✅
- **Hours 8-16**: Mobile UI and recipe display ✅
- **Hours 16-32**: Voice integration with Vapi 🗣️
- **Hours 32-40**: Polish, testing, bug fixes 💎
- **Hours 40-48**: Demo preparation and practice 🎯

See [HACKATHON_CHECKLIST.md](HACKATHON_CHECKLIST.md) for detailed breakdown.

## 🔧 API Endpoints

### Parse Recipe
```bash
POST /api/recipe/parse
Content-Type: application/json

{
  "url": "https://www.example.com/recipe"
}
```

### Get Cooking Context
```bash
POST /api/recipe/cooking-context
Content-Type: application/json

{
  "recipe": { /* recipe object */ },
  "currentStep": 1
}
```

## 🎨 Key Features Implementation

### Recipe Parsing
```javascript
// Uses Claude to extract structured data from any URL
const recipe = await parseRecipe(content, url);
// Returns: title, ingredients, steps, timing, etc.
```

### Voice Cooking
```javascript
// Vapi handles the entire voice pipeline
await vapi.start({
  assistantId: 'your-assistant-id',
  metadata: { recipe, currentStep }
});
```

### Function Calling
```javascript
// Voice commands trigger app functions
vapi.on('function-call', (call) => {
  if (call.name === 'setTimer') {
    setTimer(call.parameters.minutes);
  }
});
```

## 🧪 Testing

### Backend Tests
```bash
cd backend

# Health check
curl http://localhost:3000/health

# Test recipe parsing
curl -X POST http://localhost:3000/api/recipe/parse \
  -H "Content-Type: application/json" \
  -d '{"url":"https://www.allrecipes.com/recipe/23600/worlds-best-lasagna/"}'
```

### Frontend Tests
1. Test URL input with various formats
2. Verify recipe display shows all data
3. Navigate through cooking steps
4. Test timer functionality
5. Test voice commands (requires device)

## 🐛 Troubleshooting

### Common Issues

**Backend won't start**
```bash
cd backend
rm -rf node_modules package-lock.json
npm install
```

**Can't connect to backend from app**
- Update `API_BASE_URL` in `frontend/src/constants/theme.js`
- Use your computer's IP (not localhost) for physical devices

**Voice not working**
- Ensure microphone permissions are granted
- Voice requires real device (not simulator)
- Verify Vapi API keys and assistant ID

See [SETUP_GUIDE.md](SETUP_GUIDE.md) for more solutions.

## 🚦 Roadmap

### Phase 1 (MVP - 48 hours) ✅
- [x] Recipe URL parsing (blogs)
- [x] Structured recipe display
- [x] Step-by-step cooking UI
- [x] Basic voice integration

### Phase 2 (Next Sprint)
- [ ] YouTube video recipe parsing
- [ ] TikTok recipe support
- [ ] Advanced voice commands
- [ ] Recipe saving & history

### Phase 3 (Future)
- [ ] User-created recipes
- [ ] Ingredient substitutions AI
- [ ] Shopping list generation
- [ ] Smart kitchen device integration
- [ ] Multiplayer cooking sessions
- [ ] Recipe recommendations

## 🤝 Contributing

Built for a hackathon, but contributions welcome!

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

MIT License - feel free to use this for your hackathon project!

## 🙏 Acknowledgments

- **Anthropic** for Claude API and sponsorship
- **Groq** for ultra-fast inference
- **Vapi** for voice infrastructure
- **Expo** for making React Native development easy
- Hackathon organizers and mentors

## 📞 Contact & Support

- Issues: [GitHub Issues](your-repo-url/issues)
- Discussions: [GitHub Discussions](your-repo-url/discussions)

## ⭐ Show Your Support

If this helped you win your hackathon, please:
- ⭐ Star the repository
- 🐦 Share on Twitter with #AIHackathon
- 📝 Write about your experience

---

**Built with ❤️ in 48 hours for [Your Hackathon Name]**

Good luck with your build! 🚀👨‍🍳

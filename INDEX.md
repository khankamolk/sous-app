# 📚 Documentation Index

## 🚀 Start Here

**New to this project?** Read these in order:

1. **[GET_STARTED.md](GET_STARTED.md)** ⭐ START HERE
   - 5-minute quick start
   - Get API keys
   - Run the app
   
2. **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)** 
   - What's included
   - Success criteria
   - Next steps

3. **[FILE_STRUCTURE.md](FILE_STRUCTURE.md)**
   - Complete file listing
   - What each file does
   - Where to find things

## 📖 Complete Guide

### Setup & Configuration
- **[SETUP_GUIDE.md](SETUP_GUIDE.md)** - Detailed setup with troubleshooting
- **[README.md](README.md)** - Project overview & tech stack

### Building Features
- **[HACKATHON_CHECKLIST.md](HACKATHON_CHECKLIST.md)** - Hour-by-hour timeline
- **[VAPI_INTEGRATION.md](VAPI_INTEGRATION.md)** - Voice feature setup
- **[VIDEO_PARSING.md](VIDEO_PARSING.md)** - YouTube/TikTok parsing

### Presenting
- **[DEMO_SCRIPT.md](DEMO_SCRIPT.md)** - Pitch guide & Q&A prep

## 🗂️ By Role

### Frontend Developer
1. Start: [GET_STARTED.md](GET_STARTED.md)
2. Setup: [SETUP_GUIDE.md](SETUP_GUIDE.md) - Frontend section
3. Files: `frontend/src/screens/`
4. Timeline: [HACKATHON_CHECKLIST.md](HACKATHON_CHECKLIST.md) - Hours 8-16

### Backend Developer
1. Start: [GET_STARTED.md](GET_STARTED.md)
2. Setup: [SETUP_GUIDE.md](SETUP_GUIDE.md) - Backend section
3. Files: `backend/src/`
4. Timeline: [HACKATHON_CHECKLIST.md](HACKATHON_CHECKLIST.md) - Hours 0-8

### AI/Voice Developer
1. Start: [VAPI_INTEGRATION.md](VAPI_INTEGRATION.md)
2. Optional: [VIDEO_PARSING.md](VIDEO_PARSING.md)
3. Files: `backend/src/services/`, `frontend/src/screens/CookingSessionScreen.js`
4. Timeline: [HACKATHON_CHECKLIST.md](HACKATHON_CHECKLIST.md) - Hours 16-32

### Product/Demo Lead
1. Start: [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)
2. Prepare: [DEMO_SCRIPT.md](DEMO_SCRIPT.md)
3. Timeline: [HACKATHON_CHECKLIST.md](HACKATHON_CHECKLIST.md) - Hours 40-48

## ⏱️ By Time Available

### 5 Minutes
- [GET_STARTED.md](GET_STARTED.md) - Quick start only

### 30 Minutes
- [GET_STARTED.md](GET_STARTED.md)
- [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)
- Skim [HACKATHON_CHECKLIST.md](HACKATHON_CHECKLIST.md)

### 2 Hours
- All of the above, plus:
- [SETUP_GUIDE.md](SETUP_GUIDE.md) in detail
- [VAPI_INTEGRATION.md](VAPI_INTEGRATION.md) intro

### Full Day
- Read everything
- Set up complete environment
- Test all features
- Plan team strategy

## 🎯 By Goal

### "Just make it work"
→ [GET_STARTED.md](GET_STARTED.md) + [SETUP_GUIDE.md](SETUP_GUIDE.md)

### "Build complete app"
→ [HACKATHON_CHECKLIST.md](HACKATHON_CHECKLIST.md) + all feature docs

### "Win the hackathon"
→ Everything + [DEMO_SCRIPT.md](DEMO_SCRIPT.md)

### "Add voice features"
→ [VAPI_INTEGRATION.md](VAPI_INTEGRATION.md)

### "Support videos"
→ [VIDEO_PARSING.md](VIDEO_PARSING.md)

### "Present well"
→ [DEMO_SCRIPT.md](DEMO_SCRIPT.md)

## 📁 Code Locations

### Backend Code
```
backend/
├── src/index.js              # Server entry
├── src/routes/recipe.js      # API endpoints
├── src/services/recipeParser.js  # Claude integration
└── src/utils/webScraper.js   # URL fetching
```

### Frontend Code
```
frontend/
├── App.js                           # App entry
├── src/screens/HomeScreen.js        # URL input
├── src/screens/RecipeDetailScreen.js  # Recipe display
├── src/screens/CookingSessionScreen.js  # Cooking
└── src/services/api.js              # API calls
```

### Configuration
```
backend/.env              # API keys (create from .env.example)
frontend/app.json         # Expo config
frontend/src/constants/theme.js  # Styling & API URL
```

## 🔍 Find Specific Topics

### API Integration
- Anthropic Claude: [SETUP_GUIDE.md](SETUP_GUIDE.md), `backend/src/services/recipeParser.js`
- Groq: [SETUP_GUIDE.md](SETUP_GUIDE.md)
- Vapi: [VAPI_INTEGRATION.md](VAPI_INTEGRATION.md)

### Features
- Recipe Parsing: `backend/src/services/recipeParser.js`
- Web Scraping: `backend/src/utils/webScraper.js`
- Voice Commands: [VAPI_INTEGRATION.md](VAPI_INTEGRATION.md)
- Step Navigation: `frontend/src/screens/CookingSessionScreen.js`
- Timer: `frontend/src/screens/CookingSessionScreen.js`

### Troubleshooting
- Setup Issues: [SETUP_GUIDE.md](SETUP_GUIDE.md) - Troubleshooting section
- Voice Problems: [VAPI_INTEGRATION.md](VAPI_INTEGRATION.md) - Troubleshooting section
- Quick Fixes: [HACKATHON_CHECKLIST.md](HACKATHON_CHECKLIST.md) - Debug section

### Presentation
- Demo Flow: [DEMO_SCRIPT.md](DEMO_SCRIPT.md) - Demo Script
- Pitch Deck: [DEMO_SCRIPT.md](DEMO_SCRIPT.md) - Pitch Deck Outline
- Q&A Prep: [DEMO_SCRIPT.md](DEMO_SCRIPT.md) - Q&A Preparation

## 📊 Documentation Stats

Total documentation:
- **Files**: 9 markdown documents
- **Words**: ~12,000+
- **Pages**: ~50+ (if printed)
- **Reading time**: ~3 hours (for everything)
- **Quick start**: 5 minutes

## ✅ Pre-Hackathon Checklist

Before the hackathon starts:

- [ ] Read [GET_STARTED.md](GET_STARTED.md)
- [ ] Get all API keys (see [SETUP_GUIDE.md](SETUP_GUIDE.md))
- [ ] Run `npm install` in both backend and frontend
- [ ] Test that backend starts: `cd backend && npm run dev`
- [ ] Test that frontend runs: `cd frontend && npx expo start`
- [ ] Skim [HACKATHON_CHECKLIST.md](HACKATHON_CHECKLIST.md)
- [ ] Assign team roles
- [ ] Star this repo for future reference

## 🆘 Emergency Contact

Having issues? Check in this order:

1. ✅ Relevant documentation file
2. ✅ Troubleshooting sections
3. ✅ Example code in files
4. ✅ Hackathon mentors
5. ✅ Sponsor booths (Anthropic, Groq, Vapi)

## 🎯 Success Path

```
GET_STARTED.md (5 min)
       ↓
SETUP_GUIDE.md (30 min)
       ↓
Start building → Follow HACKATHON_CHECKLIST.md
       ↓
Add voice → VAPI_INTEGRATION.md (optional)
       ↓
Add videos → VIDEO_PARSING.md (optional)
       ↓
Prepare demo → DEMO_SCRIPT.md
       ↓
🏆 Present & Win!
```

## 💡 Quick Tips

- **Stuck?** Read the relevant doc section
- **No time?** Follow critical path in [HACKATHON_CHECKLIST.md](HACKATHON_CHECKLIST.md)
- **Presenting soon?** Read [DEMO_SCRIPT.md](DEMO_SCRIPT.md)
- **New team member?** Send them [GET_STARTED.md](GET_STARTED.md)

## 🎉 Ready to Build?

Start here: **[GET_STARTED.md](GET_STARTED.md)**

Good luck! 🚀👨‍🍳

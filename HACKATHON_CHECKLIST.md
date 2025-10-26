# 48-Hour Hackathon Checklist

## Pre-Hackathon (Do This Before Arriving!)

### ✅ Accounts & API Keys
- [ ] Create Anthropic account → Get API key
- [ ] Create Groq account → Get API key  
- [ ] Create Vapi account → Get API key
- [ ] (Optional) Create YouTube Data API key
- [ ] Save all keys in a secure note/password manager

### ✅ Development Environment
- [ ] Install Node.js 18+
- [ ] Install Expo CLI: `npm install -g expo-cli`
- [ ] Test iOS Simulator (Mac) or Android Emulator
- [ ] Install Expo Go app on phone
- [ ] Test that you can run basic React Native app

### ✅ Clone & Setup This Repository
```bash
git clone [your-repo-url]
cd cooking-assistant-app

# Backend
cd backend
npm install
cp .env.example .env
# Add API keys to .env

# Frontend  
cd ../frontend
npm install
```

### ✅ Knowledge Prep
- [ ] Read SETUP_GUIDE.md
- [ ] Skim VAPI_INTEGRATION.md
- [ ] Review DEMO_SCRIPT.md
- [ ] Test basic recipe parsing locally

### ✅ Physical Prep
- [ ] Laptop fully charged
- [ ] Phone fully charged
- [ ] Chargers packed
- [ ] Headphones for testing voice
- [ ] Snacks & water
- [ ] Backup power bank

---

## Hour-by-Hour Checklist

### Hours 0-4: Core Backend ⚡
**Goal: Get recipe parsing working**

- [ ] Start backend server
- [ ] Test health check endpoint
- [ ] Test recipe parsing with 1 simple URL
- [ ] Fix any errors in parsing
- [ ] Improve prompt if needed
- [ ] Test with 3 different recipe URLs
- [ ] Commit working version

**Success Criteria:** Can parse blog post recipe to JSON

---

### Hours 4-8: Basic Frontend 📱
**Goal: Display parsed recipes**

- [ ] Start Expo dev server
- [ ] Get basic app running on phone/simulator
- [ ] Test Home screen URL input
- [ ] Connect to backend API
- [ ] Test recipe parsing from frontend
- [ ] Fix any CORS/network issues
- [ ] Display recipe on RecipeDetail screen
- [ ] Commit working version

**Success Criteria:** Can see full recipe in app

**🚨 Checkpoint #1:** If you're here by hour 8, you're on track!

---

### Hours 8-12: Cooking Session UI 🍳
**Goal: Step-by-step cooking interface**

- [ ] Test CookingSession screen navigation
- [ ] Implement step progression (next/previous)
- [ ] Add progress bar
- [ ] Test timer functionality
- [ ] Polish UI styling
- [ ] Test full flow: parse → view → cook
- [ ] Fix any bugs
- [ ] Commit working version

**Success Criteria:** Can navigate through recipe steps

---

### Hours 12-16: Voice Integration Prep 🎤
**Goal: Setup Vapi, test basic voice**

- [ ] Create Vapi assistant in dashboard
- [ ] Configure assistant settings
- [ ] Add function definitions (timer, navigation)
- [ ] Write system prompt
- [ ] Install Vapi SDK in frontend
- [ ] Request microphone permissions
- [ ] Test basic Vapi connection
- [ ] Commit working version

**Success Criteria:** Can start/stop voice call

**🚨 Checkpoint #2:** If you're here by hour 16, great progress!

---

### Hours 16-24: Voice Cooking Guide 🗣️
**Goal: Full voice-guided cooking**

- [ ] Implement Vapi call with recipe context
- [ ] Test voice commands:
  - [ ] "What do I need?"
  - [ ] "Set timer for X minutes"  
  - [ ] "Next step"
  - [ ] "Repeat that"
  - [ ] "Can I substitute X?"
- [ ] Implement function call handlers
- [ ] Add voice activity indicators
- [ ] Test conversation flow
- [ ] Fix any voice issues
- [ ] Commit working version

**Success Criteria:** Can cook hands-free with voice

---

### Hours 24-32: Video Support (Optional) 🎥
**Goal: Parse YouTube recipes**

If ahead of schedule:
- [ ] Install youtube-transcript package
- [ ] Implement YouTube transcript fetching
- [ ] Update recipe parser for video content
- [ ] Test with 2 YouTube cooking videos
- [ ] Add TikTok support if time permits

If behind schedule:
- [ ] Skip this and focus on polish
- [ ] Mention as "roadmap" feature

**Success Criteria:** Can parse YouTube video recipe

**🚨 Checkpoint #3:** By hour 32, decide: polish vs new features

---

### Hours 32-40: Polish & Testing 💎
**Goal: Make it demo-ready**

- [ ] Test complete flow 5 times
- [ ] Fix all critical bugs
- [ ] Improve error messages
- [ ] Add loading states
- [ ] Polish UI details
- [ ] Test on actual device (not just simulator)
- [ ] Test voice in noisy environment
- [ ] Identify and fix edge cases
- [ ] Create fallback/backup plan for demo

**Demo Prep:**
- [ ] Choose 3 reliable demo URLs
- [ ] Pre-parse 2 backup recipes
- [ ] Test demo flow 3 times
- [ ] Practice demo narration

---

### Hours 40-48: Demo & Presentation 🎯
**Goal: Nail the presentation**

**Hour 40-44: Create Presentation**
- [ ] Create slide deck (use template)
- [ ] Write demo script
- [ ] Record demo video as backup
- [ ] Screenshot key features
- [ ] Prepare Q&A responses

**Hour 44-46: Practice**
- [ ] Run through demo 3 times
- [ ] Time your presentation (3-5 min)
- [ ] Practice with teammate feedback
- [ ] Test in actual demo environment if possible
- [ ] Charge all devices

**Hour 46-48: Final Prep**
- [ ] Review presentation one last time
- [ ] Test app one last time
- [ ] Pack chargers & gear
- [ ] Eat something!
- [ ] Rest for 15 minutes
- [ ] Get pumped up! 🚀

---

## Critical Path (Minimum Viable Demo)

If behind schedule, here's the ABSOLUTE MINIMUM for a working demo:

### Must Have (Core Demo):
1. ✅ Parse recipe from blog URL (1 working example)
2. ✅ Display recipe in app
3. ✅ Show step-by-step cooking interface
4. ✅ Basic voice interaction (even if limited)

### Can Skip:
- ❌ Video parsing (mention as roadmap)
- ❌ TikTok/Instagram (mention as roadmap)
- ❌ Advanced voice features
- ❌ Recipe saving/history
- ❌ Offline mode

**Focus on 1 perfect demo flow over many incomplete features!**

---

## Debug Quick Reference

### Backend Issues
```bash
# Server won't start
cd backend
rm -rf node_modules package-lock.json
npm install
npm run dev

# API key issues
echo $ANTHROPIC_API_KEY  # Check if set
cat .env  # Verify .env exists

# Port conflicts
lsof -ti:3000 | xargs kill -9
```

### Frontend Issues
```bash
# Metro bundler issues
cd frontend
npx expo start --clear

# Can't connect to backend
# Update API_BASE_URL in constants/theme.js
# Use computer's IP, not localhost

# Dependencies issues
rm -rf node_modules package-lock.json
npm install
```

### Voice Issues
```bash
# Microphone permissions
# iOS: Settings → Privacy → Microphone → [App]
# Android: Settings → Apps → [App] → Permissions

# Vapi connection failed
# Check API keys in Vapi dashboard
# Verify assistant ID is correct
# Check internet connection
```

---

## Team Roles (If 2-4 People)

### 2 People
**Person A (Backend/AI):**
- API server
- Recipe parsing
- Vapi integration
- Testing

**Person B (Frontend/Design):**
- React Native app
- UI/UX
- Navigation
- Demo preparation

### 3-4 People
**Person A (Backend):**
- API server
- Recipe parsing

**Person B (Frontend):**
- React Native app
- UI components

**Person C (AI/Voice):**
- Vapi integration
- Voice features
- Function calling

**Person D (Optional - Product):**
- Testing
- Demo prep
- Presentation
- Video editing

---

## Communication Plan

### Check-ins
- Hour 8: "Checkpoint #1 - Backend working?"
- Hour 16: "Checkpoint #2 - Frontend connected?"
- Hour 32: "Checkpoint #3 - Voice working?"
- Hour 40: "Demo prep time!"

### Division of Labor
- Use GitHub issues for task tracking
- Create branches for features
- Merge to main frequently
- Don't block each other

### Stay Synced
- 30-minute check-ins
- Share progress on team chat
- Ask for help early
- Celebrate small wins!

---

## Resources at Your Fingertips

### Documentation
- `README.md` - Overview
- `SETUP_GUIDE.md` - Detailed setup
- `VAPI_INTEGRATION.md` - Voice features
- `VIDEO_PARSING.md` - YouTube/TikTok
- `DEMO_SCRIPT.md` - Presentation guide

### Code Locations
- Backend: `backend/src/`
- Frontend screens: `frontend/src/screens/`
- API service: `frontend/src/services/api.js`
- Constants: `frontend/src/constants/theme.js`

### External Docs
- Anthropic: https://docs.anthropic.com
- Groq: https://console.groq.com/docs
- Vapi: https://docs.vapi.ai
- React Native: https://reactnative.dev
- Expo: https://docs.expo.dev

---

## Motivation & Mindset

### When Things Break (They Will!)
1. **Don't panic** - everyone's code breaks at hackathons
2. **Ask for help** - mentors are there for you
3. **Simplify** - can you solve it with less complexity?
4. **Document** - write down what you tried
5. **Take a break** - 5 minutes away helps

### Energy Management
- **Sleep 6 hours minimum** between days
- **Eat regular meals** - low blood sugar = poor decisions
- **Stand up hourly** - walk around
- **Hydrate** - water > energy drinks
- **Take real breaks** - step outside

### Remember
> "Done is better than perfect"

Your goal is a working demo, not production-ready code. If it works for the 3-minute demo, that's enough! You can always improve it later.

### Hackathon Philosophy
- ✅ Learn new tech
- ✅ Build something cool
- ✅ Meet awesome people
- ✅ Have fun
- ❌ Stress about winning

---

## Final Pre-Demo Checklist

### 30 Minutes Before
- [ ] Phone charged 100%
- [ ] Backend running
- [ ] Frontend on phone
- [ ] Test demo flow one last time
- [ ] Backup video/slides ready
- [ ] Water bottle filled
- [ ] Deep breaths 🧘

### What to Bring to Presentation
- [ ] Laptop (backend running)
- [ ] Phone (app open)
- [ ] Chargers (just in case)
- [ ] Notebook (for Q&A notes)
- [ ] Smile 😊

---

## You've Got This! 🚀

This is going to be an amazing learning experience. Trust the process, help each other, and remember - hackathons are about the journey, not just the destination.

Now go build something awesome! 👨‍🍳🤖

**Questions? Check the docs or ask a mentor!**

---

### Quick Command Reference

```bash
# Start backend
cd backend && npm run dev

# Start frontend
cd frontend && npx expo start

# Run on iOS
cd frontend && npx expo start --ios

# Run on Android
cd frontend && npx expo start --android

# Clear cache
cd frontend && npx expo start --clear

# Check backend health
curl http://localhost:3000/health

# Test recipe parsing
curl -X POST http://localhost:3000/api/recipe/parse \
  -H "Content-Type: application/json" \
  -d '{"url":"https://www.allrecipes.com/recipe/23600/worlds-best-lasagna/"}'
```

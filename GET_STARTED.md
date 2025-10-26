# 🎯 Getting Started - Quick Reference

## What You've Got

A complete AI cooking assistant app scaffold with:

✅ **Backend API** - Express.js server with Claude integration
✅ **Mobile App** - React Native (Expo) with 3 screens
✅ **Voice Ready** - Vapi integration templates
✅ **Complete Docs** - 6 comprehensive guides
✅ **48-Hour Plan** - Hour-by-hour checklist

## 🚀 Start Here (5 Minutes)

### 1. Get Your API Keys

Open these tabs and sign up:
- 🔑 https://console.anthropic.com (required)
- 🔑 https://console.groq.com (optional)  
- 🔑 https://vapi.ai (for voice)

Save your API keys somewhere safe!

### 2. Setup Backend

```bash
cd cooking-assistant-app/backend
npm install
cp .env.example .env
```

Edit `.env` and add your Anthropic API key:
```
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

Start the server:
```bash
npm run dev
```

You should see:
```
🚀 Server running on http://localhost:3000
```

### 3. Setup Frontend

Open a **new terminal**:

```bash
cd cooking-assistant-app/frontend
npm install
npx expo start
```

- Press `i` for iOS simulator
- Press `a` for Android emulator
- Or scan QR code with Expo Go app

### 4. Test It!

1. In the app, paste: `https://www.allrecipes.com/recipe/23600/worlds-best-lasagna/`
2. Click "Parse Recipe"
3. View the recipe
4. Click "Start Cooking Session"

## 📖 Documentation Overview

Read these in order:

1. **SETUP_GUIDE.md** (30 min)
   - Complete setup with troubleshooting
   - API configuration
   - Testing instructions

2. **HACKATHON_CHECKLIST.md** (15 min)
   - Hour-by-hour build plan
   - Team roles
   - Critical path

3. **VAPI_INTEGRATION.md** (20 min)
   - Voice feature setup
   - Vapi assistant configuration
   - Voice commands

4. **VIDEO_PARSING.md** (15 min, optional)
   - YouTube integration
   - TikTok support
   - Video transcription

5. **DEMO_SCRIPT.md** (20 min)
   - Presentation guide
   - Pitch deck outline
   - Q&A preparation

## 🎯 Your 48-Hour Timeline

### Day 1 (24 hours)
**Hours 0-8**: Get recipe parsing working
**Hours 8-16**: Build mobile UI
**Hours 16-24**: Basic voice integration

### Day 2 (24 hours)
**Hours 24-32**: Advanced features (video/polish)
**Hours 32-40**: Testing & bug fixes
**Hours 40-48**: Demo preparation

## 🆘 Quick Help

### Backend Not Starting?
```bash
cd backend
rm -rf node_modules
npm install
npm run dev
```

### Frontend Not Working?
```bash
cd frontend
npx expo start --clear
```

### Can't Connect to Backend?
Update `frontend/src/constants/theme.js`:
```javascript
export const API_BASE_URL = 'http://YOUR-COMPUTER-IP:3000/api';
```

## 📁 Key Files to Know

### Backend
- `backend/src/index.js` - Server entry point
- `backend/src/routes/recipe.js` - API endpoints
- `backend/src/services/recipeParser.js` - Claude integration

### Frontend  
- `frontend/App.js` - App entry point
- `frontend/src/screens/HomeScreen.js` - URL input
- `frontend/src/screens/RecipeDetailScreen.js` - Recipe display
- `frontend/src/screens/CookingSessionScreen.js` - Active cooking

### Configuration
- `backend/.env` - API keys
- `frontend/src/constants/theme.js` - API URL, colors, styling

## 💡 Pro Tips

1. **Start Simple** - Get blog parsing working before videos
2. **Test Often** - Don't wait 8 hours to test
3. **Use Docs** - All answers are in the documentation
4. **Ask for Help** - Mentors are there for you
5. **Have Fun** - This is about learning!

## 🎬 Demo Checklist

30 minutes before presenting:
- [ ] Phone 100% charged
- [ ] Backend running
- [ ] App tested one last time
- [ ] Demo URLs ready
- [ ] Backup video prepared
- [ ] Deep breath! 🧘

## 🏆 Success Metrics

You'll know you're on track if:

**By Hour 8**: ✅ Can parse a blog recipe to JSON
**By Hour 16**: ✅ Can see recipe in mobile app  
**By Hour 32**: ✅ Voice assistant connects
**By Hour 40**: ✅ Complete demo flow works

## 📞 Where to Get Help

- **Docs**: Check the 6 documentation files
- **Mentors**: Visit mentor desk at hackathon
- **Discord**: Join hackathon Discord
- **Sponsors**: Visit Anthropic/Groq/Vapi booths

## 🚀 Ready to Build?

You have everything you need. Now:

1. ✅ Read SETUP_GUIDE.md first
2. ✅ Follow HACKATHON_CHECKLIST.md
3. ✅ Build something amazing!

**Remember**: Done is better than perfect. Focus on getting one thing working really well rather than many things working poorly.

---

## 📋 Quick Command Reference

```bash
# Start backend
cd backend && npm run dev

# Start frontend  
cd frontend && npx expo start

# Clear frontend cache
cd frontend && npx expo start --clear

# Test backend
curl http://localhost:3000/health

# Install dependencies (if issues)
cd backend && rm -rf node_modules && npm install
cd frontend && rm -rf node_modules && npm install
```

---

Good luck! You've got this! 🚀👨‍🍳

P.S. If you get stuck, don't panic. Read the docs, ask for help, and remember - every hackathon project has bugs. It's all part of the learning experience!

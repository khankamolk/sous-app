# 🚀 Quick Reference Card

Print this out or keep it open during your hackathon!

## ⚡ Essential Commands

### Start Backend
```bash
cd backend
npm run dev
```
Server: http://localhost:3000

### Start Frontend
```bash
cd frontend
npx expo start
```
Then press: `i` (iOS) or `a` (Android)

### Test Backend
```bash
curl http://localhost:3000/health
```

### Reset Everything
```bash
# Backend
cd backend && rm -rf node_modules && npm install

# Frontend
cd frontend && rm -rf node_modules && npm install
npx expo start --clear
```

## 🔑 API Keys (Get These First!)

1. **Anthropic**: https://console.anthropic.com
2. **Groq**: https://console.groq.com (optional)
3. **Vapi**: https://vapi.ai (for voice)

Add to: `backend/.env`

## 📱 Testing URLs

Quick recipe URLs for testing:

```
Blog:
https://www.allrecipes.com/recipe/23600/worlds-best-lasagna/

YouTube:
https://www.youtube.com/watch?v=FBqKb6IkR-c
```

## 🐛 Quick Fixes

### "Cannot connect to backend"
Update `frontend/src/constants/theme.js`:
```javascript
export const API_BASE_URL = 'http://YOUR-IP:3000/api';
```

### "Port 3000 in use"
```bash
lsof -ti:3000 | xargs kill -9
```

### "Module not found"
```bash
cd [backend or frontend]
rm -rf node_modules package-lock.json
npm install
```

### "Expo won't start"
```bash
cd frontend
npx expo start --clear
```

## 📁 Key Files

### Backend
- `src/index.js` - Server
- `src/routes/recipe.js` - API
- `src/services/recipeParser.js` - AI
- `.env` - API keys

### Frontend
- `App.js` - Entry
- `src/screens/HomeScreen.js` - Input
- `src/screens/RecipeDetailScreen.js` - Display
- `src/screens/CookingSessionScreen.js` - Cooking
- `src/constants/theme.js` - Config

## ⏰ Timeline Checkpoints

- ✅ Hour 8: Recipe parsing works
- ✅ Hour 16: Mobile app displays recipes
- ✅ Hour 32: Voice working
- ✅ Hour 40: Demo ready

## 🎯 Critical Path

Minimum for working demo:

1. Parse 1 blog URL ✅
2. Display in app ✅
3. Step-by-step UI ✅
4. Basic voice (or skip) ⭐

## 📖 Documentation

- **START**: GET_STARTED.md
- **Setup**: SETUP_GUIDE.md
- **Timeline**: HACKATHON_CHECKLIST.md
- **Voice**: VAPI_INTEGRATION.md
- **Demo**: DEMO_SCRIPT.md

## 🆘 Help

1. Check docs first
2. Ask mentor
3. Visit sponsor booth
4. Check troubleshooting section

## 💡 Remember

- Done > Perfect
- Test frequently
- Ask for help early
- Take breaks
- Have fun! 🎉

---

**Keep this handy during your hackathon!**

More details: INDEX.md

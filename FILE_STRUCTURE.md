# 📁 Complete Project Structure

## Overview

```
cooking-assistant-app/
│
├── 📖 Documentation (7 files)
├── 🔧 Backend (Express.js API)
├── 📱 Frontend (React Native App)
└── 🛠️ Configuration Files
```

## Detailed Structure

```
cooking-assistant-app/
│
├── 📖 DOCUMENTATION
│   ├── README.md                    # Main project overview
│   ├── GET_STARTED.md              # Quick start (read first!)
│   ├── PROJECT_SUMMARY.md          # This summary doc
│   ├── SETUP_GUIDE.md              # Detailed setup & troubleshooting
│   ├── HACKATHON_CHECKLIST.md     # Hour-by-hour build plan
│   ├── VAPI_INTEGRATION.md        # Voice feature guide
│   ├── VIDEO_PARSING.md           # YouTube/TikTok parsing
│   └── DEMO_SCRIPT.md             # Presentation guide
│
├── 🔧 BACKEND (Node.js + Express)
│   ├── package.json               # Dependencies & scripts
│   ├── .env.example              # Environment variables template
│   ├── .gitignore                # Git ignore rules
│   │
│   └── src/
│       ├── index.js              # 🚀 Server entry point
│       │
│       ├── routes/
│       │   └── recipe.js         # 🛣️ API endpoints
│       │                          #   - POST /api/recipe/parse
│       │                          #   - POST /api/recipe/cooking-context
│       │
│       ├── services/
│       │   └── recipeParser.js   # 🤖 Claude AI integration
│       │                          #   - parseRecipe()
│       │                          #   - getCookingGuidance()
│       │
│       ├── utils/
│       │   └── webScraper.js     # 🌐 Content fetching
│       │                          #   - fetchWebContent()
│       │                          #   - detectPlatform()
│       │
│       └── types/
│           └── recipe.js         # 📝 Type definitions
│                                  #   - Recipe interface
│                                  #   - Ingredient, Step types
│
├── 📱 FRONTEND (React Native + Expo)
│   ├── App.js                    # 🚀 App entry point
│   ├── app.json                  # 📋 Expo configuration
│   ├── package.json              # 📦 Dependencies
│   │
│   └── src/
│       ├── screens/              # 📺 Main app screens
│       │   ├── HomeScreen.js           # 1️⃣ URL input screen
│       │   ├── RecipeDetailScreen.js   # 2️⃣ Recipe display
│       │   └── CookingSessionScreen.js # 3️⃣ Active cooking
│       │
│       ├── navigation/
│       │   └── index.js          # 🧭 Screen navigation setup
│       │
│       ├── services/
│       │   └── api.js            # 🔌 Backend API calls
│       │                          #   - parseRecipe()
│       │                          #   - getCookingContext()
│       │
│       └── constants/
│           └── theme.js          # 🎨 Colors, fonts, spacing
│                                  #   - COLORS, FONTS, SPACING
│
└── 🛠️ SETUP SCRIPTS
    └── setup-frontend.sh         # Frontend initialization script
```

## File Count & Statistics

### Backend
- **Total Files**: 6 source files
- **Main Entry**: `src/index.js`
- **API Routes**: 1 file (2 endpoints)
- **Services**: 1 file (AI integration)
- **Utils**: 1 file (web scraping)
- **Lines of Code**: ~400

### Frontend  
- **Total Files**: 7 source files
- **Screens**: 3 components
- **Services**: 1 API layer
- **Navigation**: 1 setup file
- **Lines of Code**: ~800

### Documentation
- **Total Files**: 8 markdown files
- **Total Words**: ~10,000+
- **Reading Time**: ~2 hours
- **Topics Covered**: Setup, Voice, Video, Demo, Timeline

## Key Features by File

### Backend Core

#### `src/index.js`
- Express server setup
- CORS configuration
- Route mounting
- Error handling
- Health check endpoint

#### `src/routes/recipe.js`
- Recipe parsing endpoint
- Cooking context endpoint
- Request validation
- Error responses

#### `src/services/recipeParser.js`
- Claude API integration
- Recipe extraction from content
- Structured JSON formatting
- Cooking guidance generation

#### `src/utils/webScraper.js`
- URL content fetching
- Platform detection (YouTube, TikTok, etc.)
- HTTP request handling

### Frontend Core

#### `src/screens/HomeScreen.js`
- URL input field
- Parse button
- Loading states
- Error handling
- Example recipe button

#### `src/screens/RecipeDetailScreen.js`
- Recipe title & description
- Ingredients list
- Step-by-step instructions
- Time & servings info
- "Start Cooking" button

#### `src/screens/CookingSessionScreen.js`
- Progress bar
- Current step display
- Navigation (next/previous)
- Timer functionality
- Voice assistant toggle
- Step-specific ingredients

#### `src/navigation/index.js`
- Stack navigator setup
- Screen routing
- Header configuration

#### `src/services/api.js`
- Axios instance
- API endpoint calls
- Error handling
- Response parsing

#### `src/constants/theme.js`
- Color palette
- Font sizes
- Spacing scale
- API base URL

## Dependencies

### Backend Dependencies
```json
{
  "@anthropic-ai/sdk": "^0.30.0",    // Claude AI
  "express": "^4.18.2",               // Web server
  "cors": "^2.8.5",                   // CORS handling
  "dotenv": "^16.3.1",                // Environment variables
  "axios": "^1.6.2",                  // HTTP client
  "groq-sdk": "^0.7.0"                // Groq AI (optional)
}
```

### Frontend Dependencies
```json
{
  "expo": "~52.0.0",                        // Expo framework
  "react": "18.3.1",                        // React
  "react-native": "0.76.3",                 // React Native
  "@react-navigation/native": "^6.1.9",     // Navigation
  "@react-navigation/native-stack": "^6.9.17",
  "axios": "^1.6.2",                        // HTTP client
  "@expo/vector-icons": "^14.0.0",          // Icons
  "expo-av": "~14.0.7"                      // Audio/Timer
}
```

## Configuration Files

### Backend `.env`
```bash
PORT=3000
NODE_ENV=development
ANTHROPIC_API_KEY=your_key_here
GROQ_API_KEY=your_key_here
VAPI_API_KEY=your_key_here
```

### Frontend `app.json`
```json
{
  "expo": {
    "name": "AI Cooking Assistant",
    "slug": "cooking-assistant",
    "version": "1.0.0"
  }
}
```

## API Endpoints

### Backend REST API

```
GET  /health
     → Server health check
     → Returns: { status: 'ok', message: '...' }

POST /api/recipe/parse
     → Parse recipe from URL
     → Body: { url: string }
     → Returns: { success: true, recipe: Recipe }

POST /api/recipe/cooking-context
     → Get cooking context for voice
     → Body: { recipe: Recipe, currentStep: number }
     → Returns: { success: true, context: Context }
```

## Data Flow

```
┌─────────────────────────────────────────────────────────┐
│                    USER INTERACTION                      │
└─────────────────┬───────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────┐
│  FRONTEND (React Native)                                 │
│  ┌─────────────────────────────────────────────────────┐│
│  │ HomeScreen: URL Input                               ││
│  └───────────────────┬─────────────────────────────────┘│
│                      │ POST /api/recipe/parse           │
│                      ▼                                   │
└──────────────────────┼──────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────┐
│  BACKEND (Express.js)                                    │
│  ┌─────────────────────────────────────────────────────┐│
│  │ routes/recipe.js: Handle request                    ││
│  └───────────────────┬─────────────────────────────────┘│
│                      │                                   │
│                      ▼                                   │
│  ┌─────────────────────────────────────────────────────┐│
│  │ utils/webScraper.js: Fetch URL content             ││
│  └───────────────────┬─────────────────────────────────┘│
│                      │                                   │
│                      ▼                                   │
│  ┌─────────────────────────────────────────────────────┐│
│  │ services/recipeParser.js: Parse with Claude        ││
│  └───────────────────┬─────────────────────────────────┘│
└──────────────────────┼──────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────┐
│  ANTHROPIC CLAUDE API                                    │
│  ┌─────────────────────────────────────────────────────┐│
│  │ Extract recipe structure from content               ││
│  │ Return: { title, ingredients, steps, ... }         ││
│  └───────────────────┬─────────────────────────────────┘│
└──────────────────────┼──────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────┐
│  FRONTEND (React Native)                                 │
│  ┌─────────────────────────────────────────────────────┐│
│  │ RecipeDetailScreen: Display recipe                  ││
│  └───────────────────┬─────────────────────────────────┘│
│                      │ User clicks "Start Cooking"      │
│                      ▼                                   │
│  ┌─────────────────────────────────────────────────────┐│
│  │ CookingSessionScreen: Step-by-step guide           ││
│  │ ┌─────────────────────────────────────────────────┐││
│  │ │ Voice Assistant (Vapi) - Optional               │││
│  │ └─────────────────────────────────────────────────┘││
│  └─────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────┘
```

## Testing Checklist

### Backend
- [ ] Health check: `curl http://localhost:3000/health`
- [ ] Recipe parse: Use Postman/curl to test endpoint
- [ ] Error handling: Test with invalid URLs
- [ ] Claude integration: Verify API key works

### Frontend
- [ ] App launches on simulator/device
- [ ] URL input accepts text
- [ ] Parse button triggers API call
- [ ] Recipe displays after parsing
- [ ] Navigation works between screens
- [ ] Cooking session shows steps
- [ ] Timer functionality works

### Integration
- [ ] Frontend connects to backend
- [ ] Recipe data flows correctly
- [ ] Error messages display properly
- [ ] Loading states show during API calls

## Customization Points

Want to make it your own? Modify these files:

### Branding
- `frontend/app.json` - App name, icon
- `frontend/src/constants/theme.js` - Colors

### Features
- `backend/src/services/recipeParser.js` - AI prompt
- `frontend/src/screens/CookingSessionScreen.js` - UI features

### Integrations
- `backend/src/utils/webScraper.js` - Add more sources
- `backend/src/routes/recipe.js` - Add new endpoints

## File Size Reference

```
Backend:
  src/index.js              ~50 lines
  src/routes/recipe.js      ~80 lines
  src/services/recipeParser.js ~150 lines
  src/utils/webScraper.js   ~60 lines

Frontend:
  App.js                    ~15 lines
  src/screens/HomeScreen.js ~200 lines
  src/screens/RecipeDetailScreen.js ~250 lines
  src/screens/CookingSessionScreen.js ~350 lines
  src/navigation/index.js   ~35 lines
  src/services/api.js       ~60 lines
  src/constants/theme.js    ~40 lines

Documentation:
  README.md                 ~400 lines
  SETUP_GUIDE.md           ~500 lines
  HACKATHON_CHECKLIST.md   ~600 lines
  VAPI_INTEGRATION.md      ~500 lines
  VIDEO_PARSING.md         ~400 lines
  DEMO_SCRIPT.md           ~600 lines
```

## Quick Navigation

Jump to any file quickly:

```bash
# Backend
cd backend/src
vim index.js              # Server
vim routes/recipe.js      # API
vim services/recipeParser.js  # AI

# Frontend
cd frontend/src
vim screens/HomeScreen.js      # Input
vim screens/RecipeDetailScreen.js  # Display
vim screens/CookingSessionScreen.js  # Cooking

# Docs
cd ..
vim SETUP_GUIDE.md        # Setup
vim HACKATHON_CHECKLIST.md  # Timeline
```

---

This structure is designed for maximum clarity and hackathon efficiency. Every file has a clear purpose, and the separation of concerns makes it easy to work in parallel as a team.

Happy coding! 🚀

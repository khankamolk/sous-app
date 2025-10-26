# Setup Guide - AI Cooking Assistant

## Prerequisites

- Node.js 18+ installed
- npm or yarn
- iOS Simulator (Mac) or Android Studio (for emulator)
- Expo Go app on your phone (for testing)

## Step 1: Get API Keys

### Anthropic API Key
1. Go to https://console.anthropic.com/
2. Sign up or log in
3. Go to API Keys section
4. Create a new key
5. Copy the key (starts with `sk-ant-`)

### Groq API Key (Optional but recommended)
1. Go to https://console.groq.com/
2. Sign up or log in
3. Create API key
4. Copy the key

### Vapi API Key (For voice features)
1. Go to https://vapi.ai/
2. Sign up for account
3. Get your API key from dashboard
4. Later: Create an assistant in Vapi dashboard

## Step 2: Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env and add your API keys
nano .env  # or use any text editor
```

Your `.env` should look like:
```
PORT=3000
ANTHROPIC_API_KEY=sk-ant-your-key-here
GROQ_API_KEY=your-groq-key
VAPI_API_KEY=your-vapi-key
```

```bash
# Start the backend server
npm run dev
```

You should see:
```
🚀 Server running on http://localhost:3000
📝 Health check: http://localhost:3000/health
```

Test it: Open http://localhost:3000/health in your browser

## Step 3: Frontend Setup

Open a NEW terminal window:

```bash
cd frontend

# Install dependencies
npm install

# Start Expo
npx expo start
```

This will show a QR code. You can:
- Press `i` for iOS simulator
- Press `a` for Android emulator  
- Scan QR with Expo Go app on your phone

## Step 4: Testing the Basic Flow

1. In the app, paste this example URL:
   ```
   https://www.allrecipes.com/recipe/23600/worlds-best-lasagna/
   ```

2. Click "Parse Recipe"

3. The backend should parse the recipe using Claude

4. You'll see the recipe details

5. Click "Start Cooking Session" to test the step-by-step interface

## Step 5: Vapi Integration (Voice Features)

This requires additional setup:

### Install Vapi SDK
```bash
cd frontend
npm install @vapi-ai/react-native
```

### Create Vapi Assistant
1. Log into Vapi dashboard
2. Create a new assistant
3. Configure:
   - Model: GPT-4 or Claude
   - Voice: Choose a voice
   - System prompt: "You are a helpful cooking assistant..."
   - Enable function calling for timers

### Update CookingSessionScreen.js

Replace the `toggleVoiceAssistant` function with actual Vapi integration:

```javascript
import Vapi from '@vapi-ai/react-native';

// Initialize Vapi
const vapi = new Vapi('your-vapi-public-key');

const toggleVoiceAssistant = async () => {
  if (!isVoiceActive) {
    try {
      // Start Vapi call with recipe context
      await vapi.start({
        assistantId: 'your-assistant-id',
        metadata: {
          recipe: recipe,
          currentStep: currentStep,
        }
      });
      setIsVoiceActive(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to start voice assistant');
    }
  } else {
    vapi.stop();
    setIsVoiceActive(false);
  }
};
```

## Troubleshooting

### Backend Issues

**"Cannot find module"**
```bash
cd backend
rm -rf node_modules package-lock.json
npm install
```

**"ANTHROPIC_API_KEY is not set"**
- Make sure .env file exists in backend/
- Make sure .env has the correct key
- Restart the server

**Port 3000 already in use**
```bash
# Kill the process on port 3000
lsof -ti:3000 | xargs kill -9
```

### Frontend Issues

**"Unable to resolve module"**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npx expo start --clear
```

**Can't connect to backend**
- Make sure backend is running
- Update API_BASE_URL in `frontend/src/constants/theme.js`
- For physical device, use your computer's local IP:
  ```javascript
  export const API_BASE_URL = 'http://192.168.1.XXX:3000/api';
  ```

**Metro bundler issues**
```bash
npx expo start --clear
```

## Project Structure Overview

```
cooking-assistant-app/
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   └── recipe.js          # API endpoints
│   │   ├── services/
│   │   │   └── recipeParser.js    # Claude integration
│   │   ├── utils/
│   │   │   └── webScraper.js      # URL fetching
│   │   └── index.js               # Server entry
│   ├── package.json
│   └── .env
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
│   │       └── theme.js                # Colors, spacing
│   ├── App.js
│   └── package.json
│
└── README.md
```

## Next Steps for Hackathon

1. **Hour 0-4**: Get basic parsing working
   - Test with different recipe URLs
   - Improve parsing prompts if needed

2. **Hour 4-8**: Polish UI
   - Add loading animations
   - Better error messages
   - Recipe image support

3. **Hour 8-16**: Vapi integration
   - Set up Vapi assistant
   - Implement voice controls
   - Test conversation flow

4. **Hour 16-24**: Advanced features
   - Timer functionality
   - Progress persistence
   - Recipe history

5. **Hour 24-32**: Video support
   - YouTube transcript API
   - TikTok video parsing
   - Test with video recipes

6. **Hour 32-40**: Testing & polish
   - Test all flows
   - Fix bugs
   - Improve prompts

7. **Hour 40-48**: Demo prep
   - Record demo video
   - Prepare presentation
   - Deploy if needed

## Tips for Success

- Start simple, add complexity later
- Test frequently with real recipes
- Have fallbacks for demo (pre-parsed recipes)
- Focus on the voice experience - it's your differentiator
- Use the sponsor tech prominently in your demo
- Practice your pitch!

Good luck! 🚀

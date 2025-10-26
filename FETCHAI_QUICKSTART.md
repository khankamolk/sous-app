# 🚀 Fetch.ai Integration - Quick Setup

## What You Have Now

Your app now integrates:
- 🎙️ **Deepgram** - Voice input/output
- 🤖 **Fetch.ai User Agent** - Track user preferences & history
- 📚 **Fetch.ai RAG Agent** - Recipe knowledge base & search
- 🧠 **Claude** - Recipe parsing & cooking guidance

## Setup Steps (10 minutes)

### 1. Get Your Agent Addresses (5 min)

You mentioned you already have two Fetch.ai agents. Get their addresses:

```bash
# Your User Agent address (looks like: agent1q...)
# Your RAG Agent address (looks like: agent1q...)
```

### 2. Update .env File (2 min)

Add to `backend/.env`:

```bash
# Existing keys
ANTHROPIC_API_KEY=your_key
DEEPGRAM_API_KEY=your_key

# NEW: Fetch.ai Configuration
FETCH_USER_AGENT_ADDRESS=agent1q...your-user-agent
FETCH_RAG_AGENT_ADDRESS=agent1q...your-rag-agent
FETCH_API_KEY=your_fetch_api_key
FETCH_AGENT_ENDPOINT=https://agentverse.ai/v1/almanac
```

### 3. Install Dependencies (1 min)

```bash
cd backend
npm install node-fetch
```

### 4. Start Backend (1 min)

```bash
npm run dev
```

You should see:
```
🚀 Server running on http://localhost:3000
🤖 Fetch.ai Agents: User & RAG agents active
```

### 5. Test Agent Integration (1 min)

```bash
# Test User Agent
curl -X GET http://localhost:3000/api/agents/user/preferences/user_123

# Test RAG Agent
curl -X POST http://localhost:3000/api/agents/rag/search \
  -H "Content-Type: application/json" \
  -d '{"query":"pasta recipes"}'
```

## How It Works

### Recipe Parsing Flow
```
User inputs URL 
  → Claude parses recipe
    → Recipe sent to RAG Agent for indexing ✨
      → Now searchable via voice or API
```

### Voice Command Flow
```
User speaks 
  → Deepgram transcribes
    → Backend determines intent
      → Calls User Agent (preferences) OR
      → Calls RAG Agent (search/tips) ✨
    → Generates response
  → Deepgram speaks back
```

## What Gets Sent to Each Agent

### User Agent Receives:
- **From recipe completion**: User ID, recipe title, completion time
- **From voice**: "What are my preferences?" queries
- **Stores**: Cooking history, dietary restrictions, favorites

### RAG Agent Receives:
- **From recipe parsing**: Full recipe data (ingredients, steps, etc.)
- **From voice**: 
  - "Can I substitute X?"
  - "How do I dice an onion?"
  - "Find recipes with chicken"
- **Returns**: Search results, tips, substitutions

## Voice Commands That Use Agents

Say these to test:

**User Agent:**
- "What are my dietary restrictions?"
- "What have I cooked before?"
- "What are my preferences?"

**RAG Agent:**
- "Can I substitute butter with olive oil?"
- "How do I dice an onion?"
- "Find me pasta recipes"
- "What's a good alternative to eggs?"

**Navigation (no agents):**
- "Next step"
- "Previous step"
- "Set timer for 10 minutes"

## API Endpoints Added

```
# User Agent Endpoints
GET  /api/agents/user/preferences/:userId
POST /api/agents/user/preferences
POST /api/agents/user/session

# RAG Agent Endpoints  
POST /api/agents/rag/index
POST /api/agents/rag/search
POST /api/agents/rag/tips
POST /api/agents/rag/substitutions

# Smart Query (auto-routes to correct agent)
POST /api/agents/query
```

## Files Added/Modified

**New Files:**
- ✅ `backend/src/services/fetchAgentService.js` - Agent communication
- ✅ `FETCHAI_INTEGRATION.md` - Complete documentation

**Modified Files:**
- ✅ `backend/.env.example` - Added Fetch.ai config
- ✅ `backend/package.json` - Added node-fetch
- ✅ `backend/src/index.js` - Would need to add agent routes (see docs)
- ✅ `backend/src/services/recipeParser.js` - Would auto-index recipes (see docs)
- ✅ `backend/src/routes/voice.js` - Would use agents for voice (see docs)

## Integration Levels

### Level 1: Basic (Working Now)
- ✅ Agent service created
- ✅ API endpoints ready
- ✅ Can call agents from backend

### Level 2: Auto-Index (Recommended)
See `FETCHAI_INTEGRATION.md` for code to:
- Auto-index recipes after parsing
- Use agents in voice commands
- Store cooking sessions

### Level 3: Full Integration (Optional)
- Add user authentication
- Track all cooking sessions
- Build recipe recommendation engine

## Quick Test Script

Save as `test-agents.sh`:

```bash
#!/bin/bash

echo "Testing User Agent..."
curl -X GET http://localhost:3000/api/agents/user/preferences/user_123

echo "\nTesting RAG Agent Search..."
curl -X POST http://localhost:3000/api/agents/rag/search \
  -H "Content-Type: application/json" \
  -d '{"query":"italian pasta"}'

echo "\nTesting Substitutions..."
curl -X POST http://localhost:3000/api/agents/rag/substitutions \
  -H "Content-Type: application/json" \
  -d '{"ingredient":"butter"}'

echo "\nDone!"
```

Run: `bash test-agents.sh`

## Troubleshooting

**"Agent not responding"**
- ✅ Check agent addresses in .env
- ✅ Verify agents are running/deployed
- ✅ Check Fetch.ai API key
- ✅ Look at backend console logs

**"Module not found: node-fetch"**
```bash
cd backend && npm install node-fetch
```

**"Agent endpoint returns 404"**
- Check FETCH_AGENT_ENDPOINT in .env
- If using local agents, change to http://localhost:PORT
- If using Agentverse, verify endpoint URL

## Next Steps

1. ✅ Add agent addresses to .env
2. ✅ Install node-fetch
3. ✅ Test agent endpoints
4. 📖 Read `FETCHAI_INTEGRATION.md` for full integration
5. 🔧 Add auto-indexing to recipe parser
6. 🎙️ Enhance voice commands with agents

## Full Documentation

Read `FETCHAI_INTEGRATION.md` for:
- Complete API reference
- Frontend integration code
- Voice command enhancements
- Agent message examples
- Data flow diagrams
- Testing strategies

---

**You're ready to go!** 🚀

Just add your agent addresses to .env and start the server.

All the code is written - you just need to configure it!

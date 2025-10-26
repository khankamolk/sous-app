# 🤖 Fetch.ai RAG Agent

This folder contains the Python-based RAG (Retrieval-Augmented Generation) agent that powers intelligent cooking responses.

## What It Does

- 📚 **Indexes recipes** from the backend (automatic)
- 🔍 **Semantic search** using FAISS vector database
- 🧠 **AI responses** using GPT-4
- 🎯 **Context-aware** answers based on current recipe & step

## Quick Start

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Add OpenAI API Key

Edit `rag_agent.py`, line 12:

```python
OPENAI_API_KEY = "sk-..."  # Your OpenAI API key here
```

Get your key at: https://platform.openai.com/api-keys

### 3. Run the Agent

```bash
python rag_agent.py
```

**Expected output:**
```
============================================================
🤖 Cooking RAG Agent Started
📍 Address: agent1q2kxet3...
🌐 Endpoint: http://localhost:8001/submit
🧠 AI Model: GPT-4 with FAISS vector search
============================================================
✅ Initialized cooking knowledge base
```

**Keep this running!** The backend needs it.

## How It Works

### 1. Recipe Indexing
When you parse a recipe in the app:
```
Recipe parsed → Sent to this agent → Creates vector embeddings → Stored in FAISS
```

### 2. Voice Queries
When you ask a cooking question:
```
Your question → Agent searches vectors → Finds relevant info → GPT-4 generates answer
```

### 3. Example Flow

```python
# User asks: "Can I substitute butter?"

# Agent searches knowledge base:
knowledge = "Butter can be substituted with olive oil, coconut oil, ghee..."

# GPT-4 generates response:
response = "Yes, you can substitute butter with olive oil or coconut oil. 
            Both work well for sautéing and have similar cooking properties."

# Response sent back to app → Spoken by Deepgram TTS
```

## Message Types

The agent handles 3 types of requests:

### 1. Index Recipe
```json
{
  "action": "index_recipe",
  "recipe": {
    "title": "Pasta Carbonara",
    "ingredients": [...],
    "steps": [...]
  }
}
```

### 2. Query (Voice Input)
```json
{
  "action": "query",
  "query": "Can I substitute butter?",
  "recipe_context": {"title": "Pasta Carbonara"},
  "current_step": 2
}
```

### 3. Scrape Knowledge
```json
{
  "action": "scrape_knowledge",
  "url": "https://www.seriouseats.com/knife-skills"
}
```

## Testing

### Test Direct Query
```bash
curl -X POST http://localhost:8001/submit \
  -H "Content-Type: application/json" \
  -d '{
    "action": "query",
    "query": "How do I dice an onion?",
    "recipe_context": null
  }'
```

### Test Recipe Indexing
```bash
curl -X POST http://localhost:8001/submit \
  -H "Content-Type: application/json" \
  -d '{
    "action": "index_recipe",
    "recipe": {
      "title": "Test Recipe",
      "ingredients": [{"name": "butter", "amount": "2 tbsp"}],
      "steps": [{"stepNumber": 1, "instruction": "Melt butter"}]
    }
  }'
```

## Built-In Knowledge

The agent starts with basic cooking knowledge:

### Techniques
- Dicing, sautéing, simmering, blanching, searing, etc.

### Substitutions
- Butter → olive oil, coconut oil, ghee
- Eggs → flax eggs, applesauce, banana
- Milk → almond milk, oat milk, soy milk
- And more...

### Timing Tips
- Pasta cooking times
- Meat temperatures
- Vegetable doneness

## Architecture

```
┌─────────────────────────────────────────┐
│         rag_agent.py                    │
│  ┌────────────────────────────────────┐ │
│  │  1. Recipe Vector Stores           │ │
│  │     (FAISS databases)              │ │
│  └────────────────────────────────────┘ │
│  ┌────────────────────────────────────┐ │
│  │  2. Cooking Knowledge Store        │ │
│  │     (Pre-loaded techniques)        │ │
│  └────────────────────────────────────┘ │
│  ┌────────────────────────────────────┐ │
│  │  3. GPT-4 (OpenAI)                 │ │
│  │     (Response generation)          │ │
│  └────────────────────────────────────┘ │
└─────────────────────────────────────────┘
```

## Requirements

- Python 3.8+
- OpenAI API key (GPT-4 access)
- ~500MB RAM per session
- Internet connection

## Dependencies

- `uagents` - Fetch.ai agent framework
- `beautifulsoup4` - Web scraping
- `langchain` - LLM orchestration
- `langchain-openai` - OpenAI integration
- `faiss-cpu` - Vector database
- `openai` - OpenAI API

## Costs

Per query:
- GPT-4: ~$0.03
- Very affordable for hackathon!

## Troubleshooting

### "Module not found"
```bash
pip install -r requirements.txt
```

### "OpenAI API error"
- Check API key in `rag_agent.py`
- Verify at https://platform.openai.com/api-keys

### "Port 8001 in use"
```bash
# Change port in rag_agent.py, line 17:
port=8002,  # Use different port

# Update backend fetchAgentService.js:
const RAG_AGENT_URL = 'http://localhost:8002/submit';
```

### "Agent not responding"
```bash
# Check if running:
curl http://localhost:8001/submit

# Restart:
pkill python
python rag_agent.py
```

## Production Notes

For production deployment:

1. **Replace FAISS with Pinecone/Weaviate**
   ```python
   # More scalable vector database
   from pinecone import Pinecone
   ```

2. **Add caching**
   ```python
   # Cache common queries
   from functools import lru_cache
   ```

3. **Add monitoring**
   ```python
   # Log all queries
   import logging
   ```

4. **Deploy to cloud**
   - AWS Lambda / Google Cloud Run
   - Or use Fetch.ai AgentVerse

## Learn More

- Fetch.ai Docs: https://docs.fetch.ai
- LangChain: https://python.langchain.com
- FAISS: https://github.com/facebookresearch/faiss

---

**The agent is the brain of your cooking assistant! 🧠**

Keep it running while using the app.

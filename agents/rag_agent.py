from uagents import Agent, Field, Model, Context
from bs4 import BeautifulSoup
from langchain_anthropic import ChatAnthropic
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain.prompts import ChatPromptTemplate
import requests
import os
from typing import List, Dict, Optional


# ===== CONFIGURATION =====
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY")  # Replace with your actual key
llm = ChatAnthropic(model="claude-3-5-sonnet-20241022", anthropic_api_key=ANTHROPIC_API_KEY, temperature=0.7)
embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")

# ===== AGENT SETUP =====
agent = Agent(
    name="cooking_rag_agent",
    port=8001,
    seed="cooking-assistant-rag-seed",
    endpoint=["http://localhost:8001/submit"],
)

# ===== STORAGE =====
# Store indexed recipes and their vector stores
recipe_vector_stores = {}
all_recipes = []
cooking_knowledge_store = None

# ===== REQUEST MODELS =====

class RecipeIndexRequest(Model):
    """Index a parsed recipe into the vector database"""
    action: str = Field(description="Must be 'index_recipe'")
    recipe: Dict = Field(description="Full recipe JSON from parser")

class QueryRequest(Model):
    """Query the RAG system with voice input"""
    action: str = Field(description="Must be 'query'")
    query: str = Field(description="User's voice query from Deepgram")
    recipe_context: Optional[Dict] = Field(default=None, description="Current recipe being cooked")
    current_step: Optional[int] = Field(default=None, description="Current cooking step number")

class WebScrapeRequest(Model):
    """Scrape cooking knowledge from a URL (for building knowledge base)"""
    action: str = Field(description="Must be 'scrape_knowledge'")
    url: str = Field(description="URL to scrape cooking knowledge from")

# ===== RESPONSE MODELS =====

class RAGResponse(Model):
    """Response from the RAG agent"""
    success: bool = Field(description="Success status")
    response: str = Field(description="AI-generated response text")
    should_respond: bool = Field(default=True, description="Whether to speak this response")
    data: Optional[Dict] = Field(default=None, description="Additional data")

# ===== HELPER FUNCTIONS =====

def scrape_website(url):
    """Scrape text content from a URL"""
    try:
        response = requests.get(url, timeout=10)
        response.raise_for_status()
        soup = BeautifulSoup(response.text, "html.parser")
        paragraphs = soup.find_all("p")
        return " ".join([para.get_text() for para in paragraphs]) if paragraphs else "No content found."
    except requests.RequestException as e:
        return f"Failed to retrieve content: {str(e)}"

def generate_ai_response(query, context, recipe_context=None):
    """
    Generate intelligent response using Claude 3.5 Sonnet
    
    Args:
        query: User's question
        context: Retrieved relevant text
        recipe_context: Current recipe being cooked (if any)
    """
    system_prompt = """You are a concise cooking assistant for voice interaction.
    - Keep responses VERY brief (1-2 sentences max)
    - Be direct and practical
    - No greetings or pleasantries unless asked
    - For techniques, give quick step-by-step
    - If they say "I'm done", just acknowledge briefly
    """
    
    # Add recipe context if available
    if recipe_context:
        system_prompt += f"\n\nUser is cooking: {recipe_context.get('title', 'a recipe')}"
        if recipe_context.get('current_step'):
            system_prompt += f", currently on step {recipe_context['current_step']}"
    
    prompt_template = ChatPromptTemplate.from_messages([
        ("system", system_prompt),
        ("user", "Context: {context}\n\nQuestion: {query}\n\nAnswer briefly:")
    ])
    
    full_response = llm.invoke(prompt_template.format(
        context=context,
        query=query
    ))
    
    return full_response.content.strip() if hasattr(full_response, "content") else "I'm not sure how to help with that."

# ===== STARTUP =====

@agent.on_event('startup')
async def startup(ctx: Context):
    ctx.logger.info("=" * 60)
    ctx.logger.info(f"🤖 Cooking RAG Agent Started")
    ctx.logger.info(f"📍 Address: {agent.address}")
    ctx.logger.info(f"🌐 Endpoint: http://localhost:8001/submit")
    ctx.logger.info(f"🧠 AI Model: Claude 3.5 Sonnet with FAISS vector search")
    ctx.logger.info(f"📦 Embeddings: HuggingFace (free, local)")
    ctx.logger.info("=" * 60)
    
    # Initialize with basic cooking knowledge
    await initialize_cooking_knowledge(ctx)

async def initialize_cooking_knowledge(ctx: Context):
    """Pre-load basic cooking knowledge"""
    global cooking_knowledge_store
    
    basic_knowledge = [
        # Techniques
        "Dicing means cutting food into small cubes, typically 1/4 to 1/2 inch. For onions: halve the onion, make horizontal cuts without cutting through the root, then vertical cuts, and finally dice across.",
        "Sautéing is cooking food quickly in a small amount of fat over medium-high heat while stirring or tossing frequently. The pan should be hot before adding ingredients.",
        "Simmering means cooking liquid at a temperature just below boiling, where small bubbles occasionally break the surface. It's gentler than boiling.",
        "Blanching involves briefly boiling vegetables then immediately plunging them into ice water to stop cooking and preserve color and texture.",
        "Searing means cooking food at high heat to create a browned, flavorful crust. Don't move the food while searing.",
        "Folding is a gentle mixing technique using a spatula in a cutting and turning motion to preserve airiness in batters.",
        "Deglazing means adding liquid to a hot pan to lift browned bits from the bottom, creating a flavorful sauce.",
        
        # Substitutions
        "Butter can be substituted with olive oil, coconut oil, ghee, or margarine in most recipes. Use the same amount.",
        "For eggs in baking, use flax eggs (1 tbsp ground flax + 3 tbsp water per egg), chia eggs, 1/4 cup applesauce, or 1/4 cup mashed banana per egg.",
        "Milk can be replaced with almond milk, oat milk, soy milk, or coconut milk in equal amounts.",
        "White sugar can be substituted with honey (use 3/4 cup per 1 cup sugar), maple syrup, or coconut sugar.",
        "All-purpose flour can be replaced with almond flour, coconut flour (use 1/4 cup per 1 cup flour), or oat flour.",
        "Heavy cream can be substituted with coconut cream, cashew cream, or Greek yogurt for savory dishes.",
        
        # Timing
        "Pasta should be cooked until al dente - firm to the bite. Usually 1-2 minutes less than package directions.",
        "Chicken breast should reach an internal temperature of 165°F (74°C). Cook about 6-8 minutes per side over medium heat.",
        "For medium-rare steak, cook 4-5 minutes per side for a 1-inch thick steak, then rest 5 minutes before cutting.",
        "Most vegetables are done when they're fork-tender but still have some bite and vibrant color.",
        "Rice generally uses a 1:2 ratio of rice to water. Bring to boil, then simmer covered for 18-20 minutes.",
        
        # General tips
        "Always read the entire recipe before starting to understand timing and required equipment.",
        "Mise en place means having all ingredients prepared and measured before you start cooking.",
        "Season in layers - add salt and seasoning at multiple stages of cooking for better flavor development.",
        "Let meat rest after cooking to allow juices to redistribute. About 5 minutes for chicken, 10 minutes for steak.",
        "Taste as you cook and adjust seasoning. Your palate is the best guide.",
        "Room temperature ingredients mix better in baking. Take eggs and butter out 30 minutes before baking.",
        "Don't overcrowd the pan when searing or sautéing. This causes steaming instead of browning.",
    ]
    
    try:
        cooking_knowledge_store = FAISS.from_texts(basic_knowledge, embeddings)
        ctx.logger.info("✅ Initialized cooking knowledge base with basic techniques and tips")
    except Exception as e:
        ctx.logger.error(f"❌ Failed to initialize knowledge base: {e}")

# ===== MESSAGE HANDLERS =====

@agent.on_message(model=RecipeIndexRequest, replies=RAGResponse)
async def handle_recipe_index(ctx: Context, sender: str, msg: RecipeIndexRequest):
    """Index a parsed recipe into vector database"""
    try:
        recipe = msg.recipe
        recipe_title = recipe.get('title', 'Unknown Recipe')
        ctx.logger.info(f"📚 Indexing recipe: {recipe_title}")
        
        # Create searchable text from recipe
        recipe_texts = []
        
        # Title and description
        recipe_texts.append(f"Recipe: {recipe.get('title', '')}. {recipe.get('description', '')}")
        
        # Ingredients
        ingredients = recipe.get('ingredients', [])
        if ingredients:
            ing_text = "Ingredients: " + ", ".join([
                f"{ing.get('amount', '')} {ing.get('name', '')}" 
                for ing in ingredients
            ])
            recipe_texts.append(ing_text)
        
        # Steps with details
        steps = recipe.get('steps', [])
        for step in steps:
            step_text = f"Step {step.get('stepNumber', '')}: {step.get('instruction', '')}"
            recipe_texts.append(step_text)
        
        # Create vector store for this recipe
        recipe_id = recipe.get('id', f"recipe_{len(all_recipes)}")
        recipe_vector_stores[recipe_id] = FAISS.from_texts(recipe_texts, embeddings)
        
        # Store recipe data
        all_recipes.append(recipe)
        
        ctx.logger.info(f"✅ Indexed {recipe_title} with {len(recipe_texts)} text chunks")
        ctx.logger.info(f"   Total recipes in database: {len(all_recipes)}")
        
        await ctx.send(sender, RAGResponse(
            success=True,
            response=f"Indexed {recipe_title}",
            should_respond=False,
            data={"recipe_id": recipe_id, "total_recipes": len(all_recipes)}
        ))
        
    except Exception as e:
        ctx.logger.error(f"❌ Indexing error: {e}")
        await ctx.send(sender, RAGResponse(
            success=False,
            response=f"Failed to index recipe: {str(e)}",
            should_respond=False
        ))

@agent.on_message(model=QueryRequest, replies=RAGResponse)
async def handle_query(ctx: Context, sender: str, msg: QueryRequest):
    """Handle voice queries using RAG"""
    try:
        query = msg.query
        ctx.logger.info(f"🎤 Voice Query: '{query}'")
        if msg.recipe_context:
            ctx.logger.info(f"   Recipe Context: {msg.recipe_context.get('title', 'None')}, Step: {msg.current_step}")
        
        # Check if it's a navigation command (shouldn't respond)
        navigation_keywords = ['next', 'previous', 'back', 'forward', 'skip', 'pause', 'stop']
        query_lower = query.lower()
        
        if any(keyword in query_lower for keyword in navigation_keywords):
            ctx.logger.info("   → Navigation command detected, not responding")
            await ctx.send(sender, RAGResponse(
                success=True,
                response="",
                should_respond=False
            ))
            return
        
        # Check for step completion intent
        completion_keywords = ["i'm done", "im done", "finished", "complete", "ready", "move on"]
        if any(keyword in query_lower for keyword in completion_keywords):
            ctx.logger.info("   → Step completion detected")
            await ctx.send(sender, RAGResponse(
                success=True,
                response="Great! Moving to the next step.",
                should_respond=True,
                data={"action": "next_step"}
            ))
            return
        
        # Retrieve relevant context
        context_parts = []
        
        # 1. Search cooking knowledge base
        if cooking_knowledge_store:
            try:
                knowledge_docs = cooking_knowledge_store.similarity_search(query, k=3)
                context_parts.extend([doc.page_content for doc in knowledge_docs])
                ctx.logger.info(f"   → Found {len(knowledge_docs)} relevant cooking knowledge chunks")
            except Exception as e:
                ctx.logger.warning(f"   → Knowledge search failed: {e}")
        
        # 2. Search current recipe if provided
        if msg.recipe_context:
            recipe_id = msg.recipe_context.get('id')
            if recipe_id and recipe_id in recipe_vector_stores:
                try:
                    recipe_docs = recipe_vector_stores[recipe_id].similarity_search(query, k=2)
                    context_parts.extend([doc.page_content for doc in recipe_docs])
                    ctx.logger.info(f"   → Found {len(recipe_docs)} relevant recipe chunks")
                except Exception as e:
                    ctx.logger.warning(f"   → Recipe search failed: {e}")
        
        # 3. Search all indexed recipes if looking for recipes
        search_keywords = ['recipe', 'find', 'search', 'show me', 'what recipes']
        if any(word in query_lower for word in search_keywords):
            matching_recipes = []
            for recipe in all_recipes:
                title = recipe.get('title', '').lower()
                # Simple keyword matching
                if any(word in title for word in query_lower.split() if len(word) > 3):
                    matching_recipes.append(recipe.get('title'))
            
            if matching_recipes:
                context_parts.append(f"Available recipes: {', '.join(matching_recipes[:5])}")
                ctx.logger.info(f"   → Found {len(matching_recipes)} matching recipes")
        
        # Combine context
        combined_context = "\n\n".join(context_parts[:5])  # Limit to top 5 chunks
        
        if not combined_context:
            combined_context = "No specific context available. Provide general cooking advice based on your knowledge."
        
        ctx.logger.info(f"   → Using {len(context_parts)} context chunks for AI generation")
        
        # Generate AI response
        response_text = generate_ai_response(
            query=query,
            context=combined_context,
            recipe_context={
                'title': msg.recipe_context.get('title') if msg.recipe_context else None,
                'current_step': msg.current_step
            }
        )
        
        ctx.logger.info(f"   → AI Response: {response_text[:100]}...")
        
        await ctx.send(sender, RAGResponse(
            success=True,
            response=response_text,
            should_respond=True
        ))
        
    except Exception as e:
        ctx.logger.error(f"❌ Query processing error: {e}")
        await ctx.send(sender, RAGResponse(
            success=False,
            response="Sorry, I encountered an error. Could you rephrase your question?",
            should_respond=True
        ))

@agent.on_message(model=WebScrapeRequest, replies=RAGResponse)
async def handle_web_scrape(ctx: Context, sender: str, msg: WebScrapeRequest):
    """Scrape cooking knowledge from a URL and add to knowledge base"""
    try:
        ctx.logger.info(f"🌐 Scraping cooking knowledge from: {msg.url}")
        
        scraped_text = scrape_website(msg.url)
        
        if "Failed to retrieve" in scraped_text:
            ctx.logger.error(f"   → Scraping failed: {scraped_text}")
            await ctx.send(sender, RAGResponse(
                success=False,
                response=scraped_text,
                should_respond=False
            ))
            return
        
        # Add to knowledge base
        global cooking_knowledge_store
        
        # Split into chunks (1000 characters each)
        chunks = [scraped_text[i:i+1000] for i in range(0, len(scraped_text), 1000)]
        
        if cooking_knowledge_store is None:
            cooking_knowledge_store = FAISS.from_texts(chunks, embeddings)
        else:
            new_store = FAISS.from_texts(chunks, embeddings)
            cooking_knowledge_store.merge_from(new_store)
        
        ctx.logger.info(f"✅ Added {len(chunks)} knowledge chunks from {msg.url}")
        
        await ctx.send(sender, RAGResponse(
            success=True,
            response=f"Successfully scraped and indexed content from {msg.url}",
            should_respond=False,
            data={"chunks_added": len(chunks)}
        ))
        
    except Exception as e:
        ctx.logger.error(f"❌ Web scraping error: {e}")
        await ctx.send(sender, RAGResponse(
            success=False,
            response=f"Failed to scrape: {str(e)}",
            should_respond=False
        ))

if __name__ == "__main__":
    agent.run()
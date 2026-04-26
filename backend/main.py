import os
import json
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from transformers import pipeline
from sentence_transformers import SentenceTransformer
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="ZenLaw Consumer Rights RAG API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

HF_TOKEN = os.getenv("HF_TOKEN")

# Use local sentence-transformers for embeddings (no token required)
print("Loading local embedding model...")
embedder = SentenceTransformer("all-MiniLM-L6-v2")

# Use local small LLM for generation
print("Loading local generation model (SmolLM2-135M)...")
generator = pipeline("text-generation", model="HuggingFaceTB/SmolLM2-135M-Instruct")

# Load Knowledge Base
KB_FILE = os.path.join(os.path.dirname(__file__), "data", "kb.json")
try:
    with open(KB_FILE, "r") as f:
        kb_data = json.load(f)
except Exception as e:
    print(f"Error loading KB: {e}")
    kb_data = []

# Global store for embeddings
kb_embeddings = []

def get_embedding(text: str) -> np.ndarray:
    return embedder.encode(text)

def cosine_similarity(a: np.ndarray, b: np.ndarray) -> float:
    return np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))

# Pre-compute embeddings on startup
@app.on_event("startup")
async def startup_event():
    global kb_embeddings
    print("Pre-computing embeddings for KB...")
    for item in kb_data:
        text = f"Title: {item['title']}\nContent: {item['content']}"
        emb = get_embedding(text)
        kb_embeddings.append(emb)
    print(f"Computed {len(kb_embeddings)} embeddings.")

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    message: str
    history: Optional[List[ChatMessage]] = []

def format_history(history: List[ChatMessage]) -> str:
    formatted = ""
    for msg in history:
        role = "User" if msg.role == "user" else "Assistant"
        formatted += f"{role}: {msg.content}\n"
    return formatted

@app.post("/api/chat")
async def chat_endpoint(request: ChatRequest):
    user_query = request.message
    
    # Retrieve
    query_emb = get_embedding(user_query)
    
    similarities = []
    for i, emb in enumerate(kb_embeddings):
        sim = cosine_similarity(query_emb, emb)
        similarities.append((i, sim))
    
    # Top 3 chunks
    similarities.sort(key=lambda x: x[1], reverse=True)
    top_k = similarities[:3]
    
    context_chunks = []
    for i, sim in top_k:
        if sim > 0.3: # Threshold
            chunk = kb_data[i]
            context_chunks.append(f"- {chunk['title']}: {chunk['content']}")
            
    context_str = "\n".join(context_chunks)
    if not context_str:
        context_str = "No relevant context found in the local knowledge base."

    history_str = format_history(request.history[-4:]) # limit history
    
    prompt = f"""<|im_start|>system
You are ZenLaw, a highly knowledgeable legal assistant for Indian Consumer Rights.
Use the context below to answer. Be polite and clear.
Context:
{context_str}
<|im_end|>
<|im_start|>user
{user_query}
<|im_end|>
<|im_start|>assistant
"""

    try:
        response_data = generator(
            prompt,
            max_new_tokens=256,
            temperature=0.3,
            do_sample=True,
            return_full_text=False
        )
        response_text = response_data[0]['generated_text']
        return {
            "response": response_text.strip(),
            "sources": [kb_data[i]['title'] for i, sim in top_k if sim > 0.3]
        }
    except Exception as e:
        print(f"Generation error: {e}")
        fallback = f"According to our knowledge base:\n{context_str}\n\n(Note: I'm running in offline fallback mode.)"
        return {
            "response": fallback,
            "sources": [kb_data[i]['title'] for i, sim in top_k if sim > 0.3]
        }

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "message": "Python RAG Backend is serene."}

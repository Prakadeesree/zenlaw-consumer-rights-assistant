# 🌿 ZenLaw: Consumer Rights Assistant

![ZenLaw User Interface](./website.png)

ZenLaw is a modern, entirely offline, and highly secure **Retrieval-Augmented Generation (RAG)** legal assistant tailored specifically for **Indian Consumer Rights**. It is designed to provide serene, accurate, and soothing legal guidance based on the Consumer Protection Act, 2019, E-Commerce Rules, and official ministry guidelines.

Built with an emphasis on privacy and local compute, ZenLaw runs its entire AI pipeline—including text embedding and generation—locally on your machine without requiring paid API keys like OpenAI or HuggingFace tokens.

## ✨ Key Features
- **100% Offline RAG Pipeline**: Embeddings and Language Models run locally, guaranteeing absolute data privacy and zero API costs.
- **Local Hugging Face Models**: Utilizes `sentence-transformers/all-MiniLM-L6-v2` for high-speed semantic search and `HuggingFaceTB/SmolLM2-135M-Instruct` for intelligent, lightweight text generation.
- **Curated Legal Knowledge Base**: Pre-loaded with comprehensive data on Indian Consumer Rights, Product Liability, Dispute Redressal, and E-Commerce rules.
- **Premium User Interface**: A calm, Claude-inspired light mode UI featuring sage green aesthetics, glassmorphism, responsive chat elements, and Framer Motion micro-animations.
- **Robust Architecture**: Built on a blazing-fast React + Vite frontend and a highly concurrent Python FastAPI backend.

## 🛠️ Tech Stack
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS (CDN), Framer Motion, Lucide React.
- **Backend**: Python 3, FastAPI, Uvicorn, Hugging Face Transformers, Sentence-Transformers, NumPy.
- **Architecture**: In-memory Vector Search (Cosine Similarity), Local Pipeline Inference.

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- Python (v3.10+ recommended)

### Installation

1. **Clone or Extract the Repository:**
   Navigate into the project directory.

2. **Install Frontend Dependencies:**
   ```bash
   npm install
   ```

3. **Set Up the Python Backend:**
   Create a virtual environment and install the required AI and backend packages:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   pip install fastapi uvicorn huggingface_hub python-dotenv sentence-transformers transformers torch
   ```
   *(Note: The initial setup will automatically download the lightweight LLM models (~400MB total) securely from Hugging Face on the first run).*

4. **Run the Application:**
   Start both the React frontend and the FastAPI backend concurrently with a single command:
   ```bash
   npm run dev
   ```

5. **Access ZenLaw:**
   Open your browser and navigate to `http://localhost:5173`. 

## 🛡️ Disclaimer
ZenLaw provides AI-generated legal guidance based on its curated knowledge base. It is an educational and supportive tool. Always consult a certified legal professional or a registered Consumer Dispute Redressal Commission for critical or official legal actions.

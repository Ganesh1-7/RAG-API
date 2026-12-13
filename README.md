# GenAI RAG Application

A Retrieval-Augmented Generation (RAG) application built with **Python, FastAPI, LangChain, Qdrant, Hugging Face Embeddings, and Groq LLM**.

The application retrieves relevant information from documents using semantic search and generates context-aware responses using a Large Language Model (LLM).

## 🚀 Project Overview

This project implements a document-based question-answering system using Retrieval-Augmented Generation.

Instead of relying entirely on an LLM's pre-trained knowledge, the application retrieves relevant document chunks from a vector database and uses them as context to generate answers.

### Key Features

- Document-based question answering.
- Semantic search using vector embeddings.
- PDF document processing and text extraction.
- Text chunking for efficient retrieval.
- Vector storage and similarity search with Qdrant.
- LLM-powered response generation using Groq.
- REST API development using FastAPI.
- Docker-based application containerization.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Programming Language | Python |
| Backend Framework | FastAPI |
| LLM Integration | Groq |
| LLM Framework | LangChain |
| Embedding Model | Sentence Transformers |
| Embedding Model ID | `sentence-transformers/all-MiniLM-L6-v2` |
| Vector Database | Qdrant |
| Document Processing | PyPDF |
| API Server | Uvicorn |
| Containerization | Docker |
| Version Control | Git and GitHub |

## 🏗️ Application Architecture

```text
                 User
                   |
                   v
             FastAPI Backend
                   |
                   v
             User Question
                   |
                   v
           Embedding Model
                   |
                   v
          Qdrant Vector Search
                   |
                   v
          Retrieve Relevant Chunks
                   |
                   v
           Context + Question
                   |
                   v
                Groq LLM
                   |
                   v
             Generated Answer
                   |
                   v
                User
```

### Document Ingestion Workflow

```text
PDF Documents
      |
      v
  PDF Extraction
      |
      v
  Text Splitting
      |
      v
  Generate Embeddings
      |
      v
  Store Vectors in Qdrant
```

## 📁 Project Structure

```text
rag-project/
│
├── main.py
├── requirements.txt
├── Dockerfile
├── .dockerignore
├── .env
│
├── src/
│   ├── api/
│   │   └── routes.py
│   │
│   ├── chunking
│   │   └── chunker.py
│   │
│   ├── embeddings
│   │   └── embedder.py
│   │
│   ├── ingestion
│   │   └── loader.py
│   │
│   ├── llm
│   │   └── llm_client.py
│   │
│   ├── prompts
│   │   └── prompt_templates.py
│   │
│   ├── retrieval
│   │   └── retriever.py
│   │
│   ├── utils
│   │   └── heplers.py
│   │
│   ├── validation
│   │   └── models.py
│   │
│   ├── vectordb 
│       └── vector_store.py
│
├── data/
│   └── documents/
│
└── README.md
```

*Note: Adjust the structure above to match your actual repository.*

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone git@github.com:Ganesh1-7/YOUR-REPOSITORY.git

cd YOUR-REPOSITORY
```

### 2. Create a Virtual Environment

```bash
python -m venv .venv
```

Activate it on Linux/WSL:

```bash
source .venv/bin/activate
```

Activate it on Windows:

```powershell
.venv\Scripts\activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create a `.env` file in the project root.

```env
GROQ_API_KEY=your_groq_api_key
QDRANT_URL=http://localhost:6333
QDRANT_COLLECTION_NAME=GenAI
```

Use the exact environment variable names expected by your Python code.

**Important:** Never upload your `.env` file or API keys to GitHub.

### 5. Start Qdrant

Run Qdrant using Docker:

```bash
docker run -d \
  --name qdrant \
  -p 6333:6333 \
  -p 6334:6334 \
  qdrant/qdrant
```

Qdrant dashboard:

```text
http://localhost:6333/dashboard
```

### 6. Run the FastAPI Application

```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Access the API:

- API: `http://localhost:8000`
- Swagger documentation: `http://localhost:8000/docs`
- ReDoc documentation: `http://localhost:8000/redoc`

## 🔌 API Endpoints

The application includes the following routes:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Root endpoint |
| POST | `/query` | Submit a question |
| GET | `/documents/{document_id}` | Access document information |
| GET | `/chat/{id}` | Access chat-related functionality |
| GET | `/search` | Perform similarity search |

*Confirm the HTTP methods and request/response schemas against your actual `routes.py` implementation.*

## 🐳 Docker Deployment

### 1. Build the Docker Image

```bash
docker buildx build \
  --load \
  --network=host \
  --platform linux/amd64 \
  -t rag-app .
```

### 2. Run the Container

```bash
docker run -d \
  --name rag-container \
  -p 8000:8000 \
  --env-file .env \
  rag-app
```

### 3. Check Running Containers

```bash
docker ps
```

### 4. View Application Logs

```bash
docker logs -f rag-container
```

### 5. Stop the Container

```bash
docker stop rag-container
```

### 6. Remove the Container

```bash
docker rm rag-container
```

**Note:** If Qdrant runs in a separate container, configure Docker networking and set `QDRANT_URL` to the Qdrant container's reachable address. Do not use `localhost:6333` from the application container to access a separate Qdrant container.

## 🧠 RAG Concepts Used

- **Document Loading:** Extracting text from PDF documents.
- **Text Splitting:** Dividing large documents into smaller chunks.
- **Embeddings:** Converting text into numerical vector representations.
- **Vector Database:** Storing and searching embeddings using Qdrant.
- **Semantic Search:** Retrieving relevant chunks based on meaning.
- **Augmented Generation:** Providing retrieved context to an LLM.
- **LLM:** Generating natural-language responses using Groq.

## 🔒 Security Considerations

- Store API keys in environment variables.
- Exclude `.env` from Git.
- Avoid exposing Qdrant publicly without authentication and network restrictions.
- Use appropriate access controls in production.
- Do not include credentials in Docker images.

## 🔮 Future Improvements

- Add user authentication and authorization.
- Implement conversation history and persistent chat storage.
- Add document upload and deletion APIs.
- Implement hybrid search (keyword + semantic search).
- Add RAG evaluation using RAGAS.
- Implement monitoring and logging.
- Add CI/CD using GitHub Actions and Jenkins.
- Deploy the application on AWS.
- Introduce Kubernetes-based orchestration.

## 👨‍💻 Author

**Ganesh Avchite**

GitHub: [Ganesh1-7](https://github.com/Ganesh1-7)

---

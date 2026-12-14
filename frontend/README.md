# RAG Chat Frontend

A minimal ChatGPT-style Next.js frontend for an existing FastAPI + RAG backend.

## Requirements
- Node.js 18.17+ (Node 20 LTS recommended)
- Your FastAPI backend running locally or deployed

## Run locally

```bash
npm install
cp .env.local.example .env.local
npm run dev
```

Open http://localhost:3000.

Set `NEXT_PUBLIC_API_BASE_URL` in `.env.local` to your FastAPI base URL.

## API contract assumptions

### Query
The frontend sends:

```http
POST /query
Content-Type: application/json
```

```json
{ "question": "What is RAG?", "top_k": 5 }
```

The request body is in `app/page.tsx` inside `sendMessage()`. Adjust it to match your Pydantic `QueryRequest` model (for example, add `user_id` if required).

The frontend understands common response keys: `answer`, `response`, `result`, `output`, or `message`. For source references it checks `sources`, `source_documents`, `documents`, or `context`.

Recommended response:

```json
{
  "answer": "RAG combines retrieval and generation...",
  "sources": [
    { "file_name": "rag-notes.pdf", "page": 4 }
  ]
}
```

### PDF upload
The default is `POST /documents/upload` using `multipart/form-data` with field name `file`.

Configure `NEXT_PUBLIC_UPLOAD_PATH` to your actual route, and adjust the form field name in `uploadFile()` if your API expects something else. The upload route is a placeholder assumption until your actual FastAPI upload endpoint is confirmed.

## FastAPI CORS

Allow your frontend origin in FastAPI. For local development:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

Place this in your FastAPI app setup before serving requests.

## Production notes
- Set `NEXT_PUBLIC_API_BASE_URL` to the deployed HTTPS API URL.
- Restrict CORS to your real frontend domain.
- Do not put Groq, database, or other secret keys in `NEXT_PUBLIC_*` variables. Those secrets belong only on the backend.
- Add authentication and authorization before exposing private documents publicly.
- This starter keeps chat history in browser memory only; it does not persist conversations across refreshes.

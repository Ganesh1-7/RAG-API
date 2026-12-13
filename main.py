from dotenv import load_dotenv
load_dotenv()

import uvicorn
from fastapi import FastAPI
from src.api.routes import router

app = FastAPI(title="RAG API")
app.include_router(router=router)

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
            host="0.0.0.0",
            port=8000,
            reload=True
        )

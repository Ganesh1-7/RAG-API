from langchain_qdrant import QdrantVectorStore
from src.embeddings.embedder import embedding_model
from src.chunking.chunker import chunker
from functools import lru_cache

@lru_cache(maxsize=1)
def get_vectordb():
    return  QdrantVectorStore.from_documents(
            embedding=embedding_model(),
            documents=chunker(),
            url="http://127.0.0.1:6333",
            collection_name="genai"
        )
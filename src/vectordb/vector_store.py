
from functools import lru_cache
from langchain_qdrant import QdrantVectorStore

from src.embeddings.embedder import embedding_model


@lru_cache(maxsize=1)
def get_vectordb():
    return QdrantVectorStore.from_existing_collection(
        embedding=embedding_model(),
        collection_name="genai",
        url="http://127.0.0.1:6333"
    )

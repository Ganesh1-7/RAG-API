from src.vectordb.vector_store import get_vectordb

def get_context(query: str = "hi"):
    db = get_vectordb()
    context = db.similarity_search_with_score(query)
    return context

from src.ingestion.loader import document_loader
from src.chunking.chunker import chunker
from src.vectordb.vector_store import get_vectordb


def ingest_document(file_path: str, filename: str, user_id: str):

    # 1. Extract document text
    documents = document_loader(file_path)

    # 2. Add metadata
    for document in documents:
        document.metadata["source"] = filename
        document.metadata["user_id"] = user_id

    # 3. Split document into chunks
    chunks = chunker(documents)

    if not chunks:
        raise ValueError("No readable text found in document")

    # 4. Store chunks in Qdrant
    db = get_vectordb()
    db.add_documents(chunks)

    return {
        "filename": filename,
        "chunks_created": len(chunks)
    }

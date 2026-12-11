from langchain_text_splitters import RecursiveCharacterTextSplitter
from src.ingestion.loader import document_loader

def chunker():
    documents = document_loader()
    splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
    chunks = splitter.split_documents(documents)
    # print(chunks)
    return chunks
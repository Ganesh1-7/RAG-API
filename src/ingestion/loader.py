from langchain_community.document_loaders import PyPDFLoader

def document_loader(file_path: str):
    loader = PyPDFLoader(file_path)
    documents = loader.load()
    return documents

from langchain_community.document_loaders import PyPDFLoader

def document_loader():
    loader = PyPDFLoader("data/genaipython.pdf")
    documents = loader.load()
    return documents

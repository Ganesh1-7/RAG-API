from src.vectordb.vector_store import get_vectordb
from src.validation.models import ContextRequest


def get_context(data: ContextRequest):
    db = get_vectordb()

    results = db.similarity_search_with_score(
        data.prompt,
        k=data.top_k
    )
    return results

def build_context(results):

    context = "\n\n".join(
        f"""
        <document>
        <source>{doc.metadata.get('source')}</source>
        <page>{doc.metadata.get('page')}</page>
        <content>
        {doc.page_content}
        </content>
        </document>
        """
        for doc, score in results
    )

    return context
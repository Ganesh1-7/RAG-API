from fastapi import APIRouter
from src.llm.llm_client import get_response
from src.validation.models import QueryRequest
from src.retrieval.retriever import get_context

router = APIRouter()

@router.get("/query")
def query(data: QueryRequest):
    response = get_response(data.prompt)
    return {"response": response}


@router.get("/query_with_context")
def query_with_context(data: QueryRequest):
    context = get_context(data.prompt)
    return {"retrieved context": context}
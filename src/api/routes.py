from fastapi import APIRouter
from src.llm.llm_client import get_response
from src.validation.models import QueryRequest, QueryResponse, ContextRequest, ContextResponse
from src.retrieval.retriever import get_context, build_context
from src.prompts.prompt_templates import get_prompt_template

router = APIRouter()

@router.get("/query",response_model=QueryResponse)
def query(data: QueryRequest):
    retrieved_context = get_context(data)
    context = build_context(retrieved_context)
    response = get_response(question=data.prompt,context=context)
    return {
        "question": data.prompt,
        "response": response
    }


@router.get("/query_with_context",response_model=ContextResponse)
def query_with_context(data: ContextRequest):
    retrieved_context = get_context(data)
    context = build_context(retrieved_context)
    return ContextResponse(question=data.prompt, context=context)
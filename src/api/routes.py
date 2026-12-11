from fastapi import APIRouter
from src.llm.llm_client import get_response
from src.validation.models import QueryRequest

router = APIRouter()

@router.get("/query")
def query(data: QueryRequest):
    response = get_response(data.prompt)
    return {"response": response} 
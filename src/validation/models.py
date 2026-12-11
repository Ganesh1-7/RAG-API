from pydantic import BaseModel,Field

class QueryRequest(BaseModel):
    prompt: str 
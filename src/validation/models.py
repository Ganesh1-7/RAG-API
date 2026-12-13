from pydantic import BaseModel,Field

class QueryRequest(BaseModel):
    prompt: str = Field(min_length=3, max_length=1000, description="The prompt to send to the LLM")
    top_k: int = Field(default=3, description="The number of top documents to retrieve for context")
    user_id: str = Field(default="default_user", description="The user ID for the request")
    
class QueryResponse(BaseModel):
    question: str 
    response: str 
    
class ContextResponse(BaseModel):
    question: str 
    context: list 
    
class ContextRequest(BaseModel):
    prompt: str = Field(min_length=3, max_length=1000, description="The prompt to send to the LLM")
    top_k: int = Field(default=3, description="The number of top documents to retrieve for context")
    user_id: str = Field(default="default_user", description="The user ID for the request")
from fastapi import APIRouter
from src.llm.llm_client import get_response
from src.validation.models import QueryRequest, QueryResponse, ContextRequest, ContextResponse
from src.retrieval.retriever import get_context, build_context
from src.prompts.prompt_templates import get_prompt_template
import os
import tempfile

from uuid import uuid4
from fastapi import APIRouter, UploadFile, File, HTTPException, Form

from src.ingestion.document_ingestion import ingest_document


router = APIRouter()

@router.post("/query",response_model=QueryResponse)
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



@router.post("/documents/upload")
async def upload_document(
    file: UploadFile = File(...),
    user_id: str = Form(default="default_user")
):

    # Validate file extension
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are supported"
        )

    # Read uploaded file
    content = await file.read()

    # Limit file size to 10 MB
    if not content:
        raise HTTPException(status_code=400, detail="Empty file")

    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File exceeds 10 MB")

    # Create temporary PDF
    temp_path = None

    try:
        with tempfile.NamedTemporaryFile(
            suffix=".pdf",
            delete=False
        ) as temp_file:

            temp_file.write(content)
            temp_path = temp_file.name

        result = ingest_document(
            file_path=temp_path,
            filename=file.filename,
            user_id=user_id
        )

        return {
            "message": "Document uploaded and indexed successfully",
            "document_id": str(uuid4()),
            **result
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Document processing failed"
        )

    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)

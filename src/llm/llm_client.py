from langchain_groq import ChatGroq
from src.prompts.prompt_templates import get_prompt_template

llm = ChatGroq(model="openai/gpt-oss-20b")

prompt_template = get_prompt_template()

def get_response(context: str, question: str):

    prompt = prompt_template.invoke({
        "context": context,
        "question": question
    })

    response = llm.invoke(prompt)

    return response.content

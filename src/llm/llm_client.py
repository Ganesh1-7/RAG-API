from langchain_groq import ChatGroq

llm = ChatGroq(model="openai/gpt-oss-20b")

def get_response(prompt):
    res = llm.invoke(prompt)
    return res.content
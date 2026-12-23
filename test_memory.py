
import os
from dotenv import load_dotenv
from langgraph.checkpoint.postgres import PostgresSaver
from graph.builder import build_graph
load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

with PostgresSaver.from_conn_string(DATABASE_URL) as checkpointer:
    app = build_graph(checkpointer)
    config = {"configurable": {"thread_id": "test-1"}}
    result = app.invoke({"research_query": "Explain the market cap of healthcare in next five years"}, config) 
    print(result)
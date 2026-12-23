import os
from dotenv import load_dotenv
from langgraph.checkpoint.postgres import PostgresSaver
load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

def setup_db():
    if not DATABASE_URL:
        raise ValueError("DATABASE_URL is not provided")
    
    with PostgresSaver.from_conn_string(DATABASE_URL) as checkpointer:
        checkpointer.setup()
        print("Tables ban gyi")

if __name__ == "__main__":
    setup_db()
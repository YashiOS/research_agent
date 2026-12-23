import os
import boto3
from dotenv import load_dotenv
load_dotenv()

AWS_REGION = os.getenv("BEDROCK_REGION") or os.getenv("AWS_REGION")
MODEL_ID = os.getenv("BEDROCK_MODEL_ID")
TAVILY_KEY = os.getenv("TAVILY_API_KEY")
bedrock_client = boto3.client(
    service_name="bedrock-runtime",
    region_name=AWS_REGION
)
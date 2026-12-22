from analyst.config import bedrock_client, MODEL_ID
from analyst.llm import llm

# response = bedrock_client.converse(
#     modelId=MODEL_ID,
#     messages=[
#         {
#             "role": "user",
#             "content": [
#                 {"text": "Explain multi-agent AI systems."}
#             ]
#         }
#     ],
#     inferenceConfig={
#         "maxTokens": 8192
#     }
# )

response = llm.generate(
    "Explain the architecture of AI system design"
)

print(
    response
)
from analyst.config import bedrock_client, MODEL_ID


class LLMService:
        
    def __init__(self):
        self.client = bedrock_client
        self.model_id = MODEL_ID


    def generate(self, prompt:str, system_prompt) -> str:
            response = self.client.converse(
                modelId = self.model_id,
                system=[
                     {
                    "text": system_prompt
                     }
                     ],
                messages = [
                    {
                        "role": "user",
                        "content": [{"text": prompt}]
                    }
                ],
                inferenceConfig={
                    # "temperature": 0.2,
                    "maxTokens":8192
                }

            )

            content = response["output"]["message"]["content"]

            for block in content:
                if "text" in block:
                    return block["text"]

            raise ValueError("No text response received from Bedrock")


llm = LLMService()    
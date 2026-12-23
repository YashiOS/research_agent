from analyst.llm import llm
from typing import List
import json
from graph.state import ResearchState
MAX_RETRIES = 3

SYSTEM_PROMPT = """
You are a Research Planner. Break the user's query into 4-6 web search queries that together cover the topic.

Rules:
1. Each task must be a short web search query of 8-15 words.
2. Each task must name the main topic, because every search runs separately.
3. Each task must ask about one thing only.
4. Only include tasks that find information. Never include tasks such as synthesize, summarize, compare findings or write a report.
5. Tasks must not overlap with each other.
6. Keep any country, time period or industry mentioned in the user's query.
7. If the query is a greeting, small talk or not a researchable topic, return exactly [].
Example:
Query: Research the future of Generative AI in healthcare in India.
Output: [
    "Generative AI adoption in Indian hospitals and healthcare current status",
    "Top generative AI healthcare companies and startups in India",
    "Generative AI healthcare market size and growth forecast in India",
    "Regulations and ethical concerns for generative AI in Indian healthcare",
    "Future trends and opportunities for generative AI in Indian healthcare"
]

Output format:
Return only a JSON array of strings in double quotes, like the example above. No extra text, no markdown.
"""
def generate(llm_query):
    response = llm.generate(
        prompt=llm_query,
        system_prompt=SYSTEM_PROMPT
    )

    return response


def validate_list(list_of_python) -> bool:
        if not isinstance(list_of_python, list):
            return False

        if len(list_of_python) == 0:
            return False

        if not all(isinstance(task, str) for task in list_of_python):
            return False

        return True


def parse_tasks(raw):
     response = json.loads(raw)
     if not validate_list(list_of_python=response):
          raise ValueError("Error in validate list _ parse_ tasks")

     return response

def plan(query: str, max_retries = 3) -> list[str]:

    for retries in range(max_retries):
        try: 
            response = generate(query)
            parsed_tasks = parse_tasks(response)
            if parsed_tasks:
                return parsed_tasks

        except ValueError as e:
            print(f"Error on {retries} loop with error {e}")

    raise RuntimeError("Error in runtime")    

def planner_node(state: ResearchState):
    query = state["research_query"]
    query_to_plan = plan(query=query)
    return {"research_tasks": query_to_plan}

if __name__ == "__main__":
    print(planner_node({"research_query": "Explain the market cap of healthcare in next five years"}))
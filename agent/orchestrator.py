from analyst.llm import llm
from typing import List
import ast

SYSTEM_PROMPT = """
You're an Research Planner AI Assitant. Check the prompt very sharply so that no edge case will left while doing the research
You've to do:
1. Divide the query into 4-6(according to the query) independant research task.
2. Read the query with full focus so that no task or no independent task should be left behind.

Examples: 
Q. Research the future of Generative AI in healthcare in India.
Ans: [
    "Analyze current GenAI adoption in Indian healthcare.",
    "Research major companies and startups.",
    "Evaluate market growth and investment.",
    "Identify regulatory and ethical challenges.",
    "Analyze future opportunities and trends."
]

Output format: 
Python list of strings just like above examples
"""
def generate(llm_query):
    response = llm.generate(
        prompt=llm_query,
        system_prompt=SYSTEM_PROMPT
    )

    return response



response_llm = generate(llm_query="Exaplain the market cap of healthcare in next five years")
list_of_python = ast.literal_eval(response_llm)

def validate_list(list_of_python) -> bool:
        if not isinstance(list_of_python, list):
            return False

        if len(list_of_python) == 0:
            return False

        if not all(isinstance(task, str) for task in list_of_python):
            return False

        return True

print(validate_list(list_of_python=list_of_python))


from analyst.llm import llm
import json
from graph.state import ResearchState

VALIDATOR_PROMPT = """
You are a Research Validator. You will get a user's query and a numbered list of search results.
Check each result separately and decide if it is useful for answering the user's query.

Remove a result if:
1. It is not about the topic of the query.
2. It covers only a very small niche, when the user asked about the whole topic. For example, "Healthcare Super Centers" when the query is about the whole healthcare market.
3. It has no useful facts, numbers or insights, only general statements.

Keep a result if:
1. It directly helps answer the query.
2. It covers a major segment, region, driver or risk of the topic. For example, medical devices or pharma when the query is about the whole healthcare market.

Example:
Query: What is the future of the global healthcare market?
Results:
Index: 0, Title: Global Healthcare Market Size 2031, Content: The market is expected to grow at 5.6% CAGR.
Index: 1, Title: Gold Price Forecast 2031, Content: Gold may rise due to inflation.
Index: 2, Title: Medical Devices Market 2031, Content: The market will reach $818 billion by 2031.
Output: [0, 2]

Output format:
Return only a JSON array of index numbers, like the example above. If no result is useful, return []. No extra text, no markdown.
"""



def remove_duplicates(results: list):
    seen = set()
    seen_titles = set()
    unique_results = []
    for item in results:
        if not item["url"] in seen and not item["title"] in seen_titles:
            seen.add(item["url"])
            seen_titles.add(item["title"])
            unique_results.append(item)

    return unique_results


def format_results(results: list):
    text = ""
    for index, item in enumerate(results):
        text += f"Index: {index}, Title: {item["title"]}, Content: {item["content"][:300]}\n"

    return text     


def get_relevant_indexes(query: str, results: list):
    text = format_results(results=results)
    prompt=f"{query}: {text}"
    response = llm.generate(
            prompt=prompt,
            system_prompt=VALIDATOR_PROMPT
        )

    json_output = json.loads(response)
    return json_output


def validator_node(state: ResearchState):
    research_query = state["research_query"]
    research_results = state["research_results"]
    unique_results = remove_duplicates(results=research_results)
    relevant_indexes = get_relevant_indexes(query=research_query, results=unique_results)
    verified = []
    for index in relevant_indexes:
        verified.append(unique_results[index])

    return {
        "verified_sources": verified
    }    


if __name__ == "__main__":
    sample_results = [
    {
        "task": "Global healthcare market size forecast 2031",
        "url": "https://example.com/healthcare-market",
        "title": "Global Healthcare Market Size 2026-2031",
        "score": 0.76,
        "content": "The global healthcare market is valued at $12.2 trillion in 2026 and is expected to grow at 5.6% CAGR."
    },
    {
        "task": "Healthcare market growth drivers through 2031",
        "url": "https://example.com/growth-drivers",
        "title": "Healthcare Growth Drivers",
        "score": 0.71,
        "content": "Aging population and chronic disease are increasing healthcare spending worldwide."
    },
    {
        "task": "Healthcare market forecast by region 2031",
        "url": "https://example.com/healthcare-market",
        "title": "Global Healthcare Market Size 2026-2031",
        "score": 0.65,
        "content": "North America is the largest region."
    },
    {
        "task": "Healthcare market bull and bear scenarios 2031",
        "url": "https://example.com/gold-price",
        "title": "Gold Price Forecast 2031",
        "score": 0.52,
        "content": "Gold prices may rise due to inflation and a weaker rupee."
    },
    {
        "task": "Healthcare market forecast by segment 2031",
        "url": "https://example.com/medical-devices",
        "title": "Medical Devices Market 2031",
        "score": 0.74,
        "content": "The medical devices market will grow from $580 billion in 2026 to $818 billion by 2031."
    },
    {
        "task": "Global healthcare market size forecast 2031",
        "url": "https://example.com/super-centers",
        "title": "Healthcare Super Centers Market 2031",
        "score": 0.63,
        "content": "The healthcare super centers market will reach $5.35 billion by 2031."
    }
]    
    state = {
        "research_query": "Explain the market cap of healthcare in next five years",
        "research_results": sample_results
    }

    output = validator_node(state)

    for item in output["verified_sources"]:
        print(item["title"])



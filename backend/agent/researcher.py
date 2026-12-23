from tavily import TavilyClient
from analyst.config import TAVILY_KEY
from graph.state import ResearchState
import logging
from concurrent.futures import ThreadPoolExecutor

logging = logging.getLogger(__name__)


client = TavilyClient(api_key=TAVILY_KEY)


def search_web(query: str):
    try:
        tavily_result = client.search(query=query, max_results=3)
        response = tavily_result.get("results")
        return response
    except Exception as e:
        logging.exception("Search failed: %s", query)
        return []



def research_node(state: ResearchState):
    results = []
    research_tasks = state["research_tasks"]

    with ThreadPoolExecutor(max_workers=6) as executor:
        all_results = list(executor.map(search_web, research_tasks))
        for task, result in zip(research_tasks, all_results):
            for item in result:
                results.append({
                "task": task,
                "url": item["url"],
                "title": item["title"],
                "score": item["score"],
                "content": item["content"]
            })

    return {"research_results": results}
        

if __name__ == "__main__":
    print(research_node({"research_tasks": ["What is the density of india?"]}))
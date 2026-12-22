from tavily import TavilyClient
from analyst.config import TAVILY_KEY
from graph.state import ResearchState

client = TavilyClient(api_key=TAVILY_KEY)


def search_web(query: str):
    tavily_result = client.search(query=query, max_results=3)
    response = tavily_result.get("results")
    return response


def research_node(state: ResearchState):
    results = []
    research_tasks = state["research_tasks"]

    for tasks in research_tasks:
        result = search_web(tasks)
        for item in result:
            results.append({
                "task": tasks,
                "url": item["url"],
                "title": item["title"],
                "score": item["score"],
                "content": item["content"]
            })

    return {"research_results": results}
        

if __name__ == "__main__":
    print(research_node({"research_tasks": ["What is the density of india?"]}))
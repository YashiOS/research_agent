from langgraph.graph import START, END, StateGraph
from graph.state import ResearchState
from agent.orchestrator import planner_node
from agent.researcher import research_node
from agent.validator import validator_node
from agent.writer import writer_node

def build_graph(checkpointer=None):
    graph = StateGraph(ResearchState)

    graph.add_node("planner", planner_node)
    graph.add_node("researcher", research_node)
    graph.add_node("validator", validator_node)
    graph.add_node("writer", writer_node)

    graph.add_edge(START, "planner")
    graph.add_edge("planner", "researcher")
    graph.add_edge("researcher", "validator")
    graph.add_edge("validator", "writer")
    graph.add_edge("writer", END)

    return graph.compile(checkpointer=checkpointer)

if __name__ == "__main__":
    app = build_graph()
    result = app.invoke({"research_query": "Explain the market cap of healthcare in next five years"})
    total = len(result["research_results"])
    verified = len(result["verified_sources"])

    print(f"Total results: {total}")
    print(f"Verified: {verified}")
    print(f"Relevance: {verified / total * 100:.0f}%")

    print("\nKept:")
    for item in result["verified_sources"]:
        print("-", item["title"])

    print("\nRemoved:")
    for item in result["research_results"]:
        if item not in result["verified_sources"]:
            print("-", item["title"])

    print("\n===== REPORT =====\n")
    print(result["final_report"])            


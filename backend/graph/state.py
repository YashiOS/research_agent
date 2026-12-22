from typing import TypedDict, List, Dict, Any

class ResearchState(TypedDict):
    research_query: str
    research_tasks: List[str]
    research_results: List[Dict[str, Any]]
    analysis: str
    verified_sources: List[Dict[str, Any]]
    final_report: str
    messages: List[str]


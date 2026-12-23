from fastapi import FastAPI, HTTPException
from graph.builder import build_graph
from pydantic import BaseModel, Field
import logging

logger = logging.getLogger(__name__)
research_graph = build_graph()
app = FastAPI(title="Research Agent API")

class Request(BaseModel):
    query: str = Field(min_length = 10, max_length = 300)

class Source(BaseModel):
    title: str
    url: str


class ResearchResponse(BaseModel):
    report: str
    sources: list[Source]

    
@app.get("/health")
def main():
    return {"status":200, "message": "Its working"}

@app.post("/research", response_model=ResearchResponse)
def research(request: Request):
    try:
        result = research_graph.invoke({"research_query": request.query})
        return ResearchResponse(
            report=result["final_report"],
            sources=result["verified_sources"],
        )
    except Exception:
        logger.exception("Research failed")
        raise HTTPException(
            status_code=500,
            detail="Report nahi ban payi, thodi der baad try karo.",
        )


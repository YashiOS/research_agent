# Multi-Agent Research Analyst: Roadmap

Input: company name (+ optional ticker)
Output: 1-page research brief with citations [S1], [S2], [FIN]

## Architecture
START → Planner → (Researcher ∥ Financials) → Writer → Critic
Critic → approved → Finalize → END
Critic → needs facts → Follow-up Research → Writer
Critic → needs rewrite → Writer   (max 2 rounds)

---

## Phase 1: Foundation (Day 1)
- [ ] venv, requirements.txt, .gitignore, .env
- [ ] analyst/config.py: model name, MAX_REVISIONS, RESULTS_PER_QUERY
- [ ] analyst/state.py: ResearchState with reducers for sources + log
**Done when:** `from analyst.state import ResearchState` works

## Phase 2: Tools (Day 1–2)
- [ ] analyst/tools.py → web_search(query) using Tavily
- [ ] analyst/tools.py → company_financials(ticker) using yfinance
- [ ] Test each one alone in a scratch script
**Done when:** search "Zomato news" returns results, and "AAPL" returns market cap, P/E, revenue

## Phase 3: LLM layer + Planner (Day 2)
- [ ] analyst/llm.py → structured(schema, ...) and text(...) via init_chat_model
- [ ] Planner node: Pydantic schema → 5–7 queries + ticker guess
**Done when:** planner("Infosys") returns good queries + INFY.NS

## Phase 4: Research nodes (Day 3)
- [ ] Researcher: run queries in parallel (ThreadPoolExecutor)
- [ ] Remove duplicate URLs, assign IDs S1, S2...
- [ ] Financials node: skip if no ticker, catch errors
**Done when:** state has 15–25 unique numbered sources + a financials dict

## Phase 5: Writer (Day 3–4)
- [ ] Prompt: fixed sections (Snapshot, Business, Recent news, Financials, Competitors, Risks, Bull vs Bear)
- [ ] Rule: every claim cites [S#] or [FIN], no invented numbers
- [ ] On revision: include old draft + critique
**Done when:** first full draft with citations

## Phase 6: Critic + loop (Day 4–5)
- [ ] Code check: every [S#] cited actually exists
- [ ] LLM critic: approved / issues / follow_up_queries
- [ ] Router: finalize | followup | writer, capped by MAX_REVISIONS
- [ ] Follow-up research node (reuse researcher logic)
**Done when:** a weak draft triggers a rewrite and the loop ends on its own

## Phase 7: Graph + CLI (Day 5)
- [ ] analyst/graph.py: StateGraph, fan-out/fan-in, conditional edges
- [ ] Finalize: add Sources list + unresolved reviewer notes
- [ ] main.py: `python main.py "Zomato" --ticker ZOMATO.NS`
- [ ] Stream node progress to terminal, save to reports/
**Done when:** one command → markdown brief saved

## Phase 8: API + tests (Day 6)
- [ ] api.py: POST /research → report JSON
- [ ] tests/: fake LLM + fake tools, assert loop + citations
**Done when:** `pytest` passes without any API keys

## Phase 9: Ship it (Day 7)
- [ ] README: architecture diagram, sample report, how to run
- [ ] Demo video (60–90 sec) for X / LinkedIn
- [ ] Add to resume: "Built multi-agent research system with LangGraph: planner, parallel retrieval, critic-driven self-correction loop"

---

## Stretch goals (after v1)
- [ ] Streamlit / Next.js UI with live agent progress
- [ ] Compare two companies side by side
- [ ] LangSmith tracing + cost per report
- [ ] Eval set: 10 companies, score citation accuracy
- [ ] Cache sources in a vector DB, ask follow-up questions on the report
- [ ] Deploy on AWS / Railway

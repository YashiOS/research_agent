import time
from graph.builder import build_graph

graph = build_graph()
start = last = time.perf_counter()

for step in graph.stream(
    {"research_query": "Future of electric vehicles in India"},
    stream_mode="updates",
):
    now = time.perf_counter()
    print(f"{list(step)[0]}: {now - last:.1f}s")
    last = now

print(f"Total: {last - start:.1f}s")
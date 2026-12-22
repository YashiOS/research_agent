def format_sources(sources: list):
    text = ""

    for index, source in enumerate(sources, start=1):
        text += f"[S{index}]{source["title"]} \n URL: {source["url"]} \n Content: {source["content"]} \n" 


    return text    


if __name__ == "__main__":
    sample_sources = [
        {
            "task": "Global healthcare market size forecast 2031",
            "url": "https://example.com/healthcare-market",
            "title": "Global Healthcare Market Size 2026-2031",
            "score": 0.76,
            "content": "The global healthcare market is valued at $12.2 trillion in 2026 and is expected to grow at 5.6% CAGR."
        },
        {
            "task": "Largest healthcare companies by market cap",
            "url": "https://example.com/top-companies-a",
            "title": "Largest Healthcare Companies 2026",
            "score": 0.78,
            "content": "Eli Lilly is the largest healthcare company with a market cap of $697 billion."
        },
        {
            "task": "Largest healthcare companies by market cap",
            "url": "https://example.com/top-companies-b",
            "title": "Top 10 Healthcare Companies by Market Cap",
            "score": 0.76,
            "content": "Eli Lilly leads the healthcare sector with a market cap of $1.1 trillion."
        }
    ]

    print(format_sources(sample_sources))
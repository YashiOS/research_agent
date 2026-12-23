import { useCallback, useEffect, useRef, useState } from "react";
import { checkHealth, runResearch } from "./api.js";
import Composer from "./components/Composer.jsx";
import Pipeline from "./components/Pipeline.jsx";
import Report from "./components/Report.jsx";
import History from "./components/History.jsx";
import AuthButton from "./components/AuthButton.jsx";

const HISTORY_KEY = "ysgpt.history.v1";
const HISTORY_LIMIT = 20;

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveHistory(items) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
  } catch {
    /* storage full or blocked — history is a convenience only */
  }
}

export default function App() {
  const [status, setStatus] = useState("idle"); // idle | loading | done | error
  const [query, setQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [startedAt, setStartedAt] = useState(0);
  const [duration, setDuration] = useState(0);
  const [health, setHealth] = useState("checking"); // checking | up | down
  const [history, setHistory] = useState(loadHistory);
  const [historyOpen, setHistoryOpen] = useState(false);
  const abortRef = useRef(null);

  // Backend health ping
  useEffect(() => {
    let cancelled = false;
    const ping = () => {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 5000);
      checkHealth(ctrl.signal)
        .then(() => !cancelled && setHealth("up"))
        .catch(() => !cancelled && setHealth("down"))
        .finally(() => clearTimeout(t));
    };
    ping();
    const id = setInterval(ping, 20000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  const submit = useCallback(
    async (q) => {
      const text = q.trim();
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;

      setActiveQuery(text);
      setStatus("loading");
      setError("");
      setResult(null);
      const t0 = Date.now();
      setStartedAt(t0);
      window.scrollTo({ top: 0, behavior: "smooth" });

      try {
        const data = await runResearch(text, ctrl.signal);
        const secs = Math.round((Date.now() - t0) / 1000);
        setResult(data);
        setDuration(secs);
        setStatus("done");
        setHealth("up");
        const entry = {
          id: `${t0}`,
          query: text,
          createdAt: t0,
          duration: secs,
          report: data.report,
          sources: data.sources,
        };
        setHistory((prev) => {
          const next = [entry, ...prev.filter((h) => h.query !== text)].slice(0, HISTORY_LIMIT);
          saveHistory(next);
          return next;
        });
      } catch (err) {
        if (err.name === "AbortError") {
          setStatus("idle");
          return;
        }
        setError(err.message || "Something went wrong.");
        setStatus("error");
      }
    },
    []
  );

  const cancel = () => {
    abortRef.current?.abort();
    setStatus("idle");
  };

  const openFromHistory = (item) => {
    abortRef.current?.abort();
    setActiveQuery(item.query);
    setQuery(item.query);
    setResult({ report: item.report, sources: item.sources });
    setDuration(item.duration);
    setStatus("done");
    setHistoryOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteFromHistory = (id) => {
    setHistory((prev) => {
      const next = prev.filter((h) => h.id !== id);
      saveHistory(next);
      return next;
    });
  };

  const clearHistory = () => {
    setHistory([]);
    saveHistory([]);
  };

  const newSearch = () => {
    abortRef.current?.abort();
    setStatus("idle");
    setResult(null);
    setError("");
    setQuery("");
    setActiveQuery("");
  };

  const isHome = status === "idle";

  return (
    <div className="app">
      <div className="bg-orbs" aria-hidden="true">
        <span className="orb orb-1" />
        <span className="orb orb-2" />
        <span className="orb orb-3" />
      </div>

      <header className="topbar">
        <button className="brand" onClick={newSearch} aria-label="YSGPT home">
          <span className="brand-mark">Y</span>
          <span className="brand-name">
            YS<span className="grad">GPT</span>
          </span>
        </button>

        <div className="topbar-right">
          <span className={`health health-${health}`} title="Research server status">
            <span className="dot" />
            {health === "up" ? "Online" : health === "down" ? "Offline" : "Checking…"}
          </span>
          <button className="ghost-btn" onClick={() => setHistoryOpen(true)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M3 3v5h5M12 7v5l3 3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            History{history.length ? ` · ${history.length}` : ""}
          </button>
          <AuthButton />
        </div>
      </header>

      <main className={`main ${isHome ? "is-home" : ""}`}>
        {isHome && (
          <section className="hero">
            <div className="eyebrow">
              <span className="pulse" /> Autonomous research agent
            </div>
            <h1>
              Ask anything.
              <br />
              <span className="grad">Get a cited report.</span>
            </h1>
            <p className="sub">
              YSGPT plans the research, searches the web in parallel, filters out weak sources and
              writes a structured report with citations you can check.
            </p>
          </section>
        )}

        <Composer
          value={query}
          onChange={setQuery}
          onSubmit={submit}
          disabled={status === "loading"}
          compact={!isHome}
          showExamples={isHome}
        />

        {status === "loading" && (
          <Pipeline query={activeQuery} startedAt={startedAt} onCancel={cancel} />
        )}

        {status === "error" && (
          <div className="error-card" role="alert">
            <div className="error-icon">!</div>
            <div className="error-body">
              <h3>Research failed</h3>
              <p>{error}</p>
              <div className="error-actions">
                <button className="primary-btn small" onClick={() => submit(activeQuery)}>
                  Try again
                </button>
                <button className="ghost-btn" onClick={newSearch}>
                  New search
                </button>
              </div>
            </div>
          </div>
        )}

        {status === "done" && result && (
          <Report query={activeQuery} data={result} duration={duration} onNew={newSearch} />
        )}
      </main>

      <footer className="footer">
        YSGPT can make mistakes. Check the cited sources before relying on a claim.
      </footer>

      <History
        open={historyOpen}
        items={history}
        onClose={() => setHistoryOpen(false)}
        onOpen={openFromHistory}
        onDelete={deleteFromHistory}
        onClear={clearHistory}
      />
    </div>
  );
}

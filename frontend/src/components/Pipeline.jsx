import { useEffect, useState } from "react";

// Mirrors the LangGraph pipeline in graph/builder.py: planner → researcher → validator → writer.
// The /research endpoint returns only once the whole graph finishes, so stage progress here
// is an estimate based on elapsed time, not live events from the server.
const STAGES = [
  { key: "planner", label: "Planning", desc: "Breaking the question into focused search queries", until: 8 },
  { key: "researcher", label: "Researching", desc: "Searching the web in parallel", until: 30 },
  { key: "validator", label: "Validating", desc: "Filtering out irrelevant or weak sources", until: 45 },
  { key: "writer", label: "Writing", desc: "Drafting a structured, cited report", until: Infinity },
];

function fmt(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return m ? `${m}m ${String(sec).padStart(2, "0")}s` : `${sec}s`;
}

export default function Pipeline({ query, startedAt, onCancel }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const tick = () => setElapsed(Math.floor((Date.now() - startedAt) / 1000));
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [startedAt]);

  const current = STAGES.findIndex((s) => elapsed < s.until);

  return (
    <section className="pipeline card" aria-live="polite">
      <div className="pipeline-head">
        <div>
          <div className="label">Researching</div>
          <h2 className="pipeline-query">{query}</h2>
        </div>
        <div className="pipeline-timer">
          <span className="mono">{fmt(elapsed)}</span>
          <button className="ghost-btn" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </div>

      <ol className="stages">
        {STAGES.map((s, i) => {
          const state = i < current ? "done" : i === current ? "active" : "todo";
          return (
            <li key={s.key} className={`stage ${state}`}>
              <span className="stage-dot">
                {state === "done" ? (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5">
                    <path d="m5 12 5 5L20 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  i + 1
                )}
              </span>
              <div>
                <div className="stage-label">{s.label}</div>
                <div className="stage-desc">{s.desc}</div>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="skeleton">
        <div className="sk sk-h" />
        <div className="sk" />
        <div className="sk" />
        <div className="sk sk-short" />
      </div>

      <p className="pipeline-note">Deep research usually takes a minute or two. Keep this tab open.</p>
    </section>
  );
}

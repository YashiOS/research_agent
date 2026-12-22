import { useEffect } from "react";

function ago(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return new Date(ts).toLocaleDateString();
}

export default function History({ open, items, onClose, onOpen, onDelete, onClear }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <>
      <div className={`scrim ${open ? "show" : ""}`} onClick={onClose} />
      <aside className={`drawer ${open ? "open" : ""}`} aria-hidden={!open} aria-label="Research history">
        <div className="drawer-head">
          <h2>History</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close history">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {items.length === 0 ? (
          <div className="drawer-empty">
            <p>No research yet.</p>
            <p className="muted">Reports you run are saved here, in this browser only.</p>
          </div>
        ) : (
          <>
            <ul className="history-list">
              {items.map((item) => (
                <li key={item.id} className="history-item">
                  <button className="history-open" onClick={() => onOpen(item)}>
                    <span className="history-q">{item.query}</span>
                    <span className="history-meta">
                      {ago(item.createdAt)} · {item.sources?.length ?? 0} sources
                    </span>
                  </button>
                  <button className="icon-btn" onClick={() => onDelete(item.id)} aria-label="Delete from history">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
            <button className="ghost-btn danger" onClick={onClear}>
              Clear history
            </button>
          </>
        )}
      </aside>
    </>
  );
}

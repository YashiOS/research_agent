import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { extractHeadings, hostname, prepareReport, safeUrl, slugify, wordCount } from "../report.js";

function textOf(children) {
  if (typeof children === "string") return children;
  if (Array.isArray(children)) return children.map(textOf).join("");
  if (children?.props?.children) return textOf(children.props.children);
  return "";
}

function flash(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  el.classList.remove("flash");
  void el.offsetWidth; // restart animation
  el.classList.add("flash");
}

function Citation({ n, source }) {
  const host = source ? hostname(source.url) : null;
  return (
    <span className="cite-wrap">
      <button type="button" className="cite" onClick={() => flash(`source-${n}`)} aria-label={`Source ${n}`}>
        {n}
      </button>
      {source && (
        <span className="cite-tip" role="tooltip">
          <span className="cite-tip-host">{host}</span>
          <span className="cite-tip-title">{source.title}</span>
        </span>
      )}
    </span>
  );
}

export default function Report({ query, data, duration, onNew }) {
  const [copied, setCopied] = useState(false);
  const { report, sources } = data;

  const markdown = useMemo(() => prepareReport(report), [report]);
  const headings = useMemo(() => extractHeadings(report), [report]);
  const words = useMemo(() => wordCount(markdown.replace(/\[S\d+\]\(#cite-\d+\)/g, "")), [markdown]);

  const components = useMemo(
    () => ({
      h2: ({ children }) => <h2 id={slugify(textOf(children))}>{children}</h2>,
      a: ({ href = "", children }) => {
        const m = href.match(/^#cite-(\d+)$/);
        if (m) {
          const n = Number(m[1]);
          return <Citation n={n} source={sources[n - 1]} />;
        }
        const url = safeUrl(href);
        return url ? (
          <a href={url} target="_blank" rel="noopener noreferrer">
            {children}
          </a>
        ) : (
          <span>{children}</span>
        );
      },
    }),
    [sources]
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(report);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked */
    }
  };

  const download = () => {
    const blob = new Blob([`# ${query}\n\n${report}`], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ysgpt-${slugify(query).slice(0, 60) || "report"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const domains = new Set(sources.map((s) => hostname(s.url))).size;

  return (
    <section className="report-layout">
      <aside className="toc">
        <div className="toc-inner">
          <div className="label">On this page</div>
          <nav>
            {headings.map((h) => (
              <a key={h.id} href={`#${h.id}`} onClick={(e) => { e.preventDefault(); flash(h.id); }}>
                {h.text}
              </a>
            ))}
            {sources.length > 0 && (
              <a href="#sources" onClick={(e) => { e.preventDefault(); flash("sources"); }}>
                Sources
              </a>
            )}
          </nav>
        </div>
      </aside>

      <div className="report-col">
        <article className="report card">
          <header className="report-head">
            <div className="label">Research report</div>
            <h1 className="report-title">{query}</h1>
            <div className="stats">
              <span className="stat"><b>{sources.length}</b> sources</span>
              <span className="stat"><b>{domains}</b> domains</span>
              <span className="stat"><b>{words.toLocaleString()}</b> words</span>
              {duration > 0 && <span className="stat"><b>{duration}s</b> to research</span>}
            </div>
            <div className="report-actions">
              <button className="ghost-btn" onClick={copy}>{copied ? "Copied ✓" : "Copy markdown"}</button>
              <button className="ghost-btn" onClick={download}>Download .md</button>
              <button className="primary-btn small" onClick={onNew}>New research</button>
            </div>
          </header>

          <div className="prose">
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
              {markdown}
            </ReactMarkdown>
          </div>
        </article>

        {sources.length > 0 && (
          <section className="sources card" id="sources">
            <div className="sources-head">
              <h2>Sources</h2>
              <span className="muted">{sources.length} verified</span>
            </div>
            <ol className="source-grid">
              {sources.map((s, i) => {
                const url = safeUrl(s.url);
                const host = hostname(s.url);
                return (
                  <li key={`${s.url}-${i}`} id={`source-${i + 1}`} className="source">
                    <a href={url || undefined} target="_blank" rel="noopener noreferrer">
                      <span className="source-num">S{i + 1}</span>
                      <span className="source-body">
                        <span className="source-host">
                          <span className="source-avatar">{host.charAt(0).toUpperCase()}</span>
                          {host}
                        </span>
                        <span className="source-title">{s.title}</span>
                      </span>
                      <svg className="source-ext" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M7 17 17 7M8 7h9v9" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </a>
                  </li>
                );
              })}
            </ol>
          </section>
        )}
      </div>
    </section>
  );
}

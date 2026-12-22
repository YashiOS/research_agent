import { useEffect, useRef } from "react";
import { QUERY_MAX, QUERY_MIN } from "../api.js";

const EXAMPLES = [
  "Future of electric vehicles in India over the next five years",
  "How will AI change healthcare between 2027 and 2031?",
  "Market outlook for small modular nuclear reactors",
  "Impact of remote work on commercial real estate prices",
];

export default function Composer({ value, onChange, onSubmit, disabled, compact, showExamples }) {
  const ref = useRef(null);
  const len = value.trim().length;
  const tooShort = len > 0 && len < QUERY_MIN;
  const valid = len >= QUERY_MIN && len <= QUERY_MAX;

  // auto-grow textarea
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  }, [value]);

  useEffect(() => {
    if (!compact) ref.current?.focus();
  }, [compact]);

  const submit = (e) => {
    e?.preventDefault();
    if (valid && !disabled) onSubmit(value);
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className={`composer-wrap ${compact ? "compact" : ""}`}>
      <form className={`composer ${disabled ? "is-busy" : ""}`} onSubmit={submit}>
        <svg className="composer-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" strokeLinecap="round" />
        </svg>
        <textarea
          ref={ref}
          rows={1}
          value={value}
          maxLength={QUERY_MAX}
          placeholder="What should YSGPT research for you?"
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={disabled}
          aria-label="Research question"
        />
        <button type="submit" className="send-btn" disabled={!valid || disabled} aria-label="Start research">
          {disabled ? (
            <span className="spinner" />
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </button>
      </form>

      <div className="composer-meta">
        <span className={tooShort ? "warn" : ""}>
          {tooShort ? `At least ${QUERY_MIN} characters` : "Enter to research · Shift+Enter for new line"}
        </span>
        <span className={len > QUERY_MAX - 30 ? "warn" : ""}>
          {len}/{QUERY_MAX}
        </span>
      </div>

      {showExamples && (
        <div className="examples">
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              className="chip"
              onClick={() => {
                onChange(ex);
                onSubmit(ex);
              }}
              disabled={disabled}
            >
              {ex}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

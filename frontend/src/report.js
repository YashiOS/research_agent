// Helpers for turning the backend's markdown report into something we can render nicely.

/** Remove the trailing "## Sources" section — we render `sources` as cards instead. */
export function stripSourcesSection(report) {
  return report.replace(/\n#{1,6}\s*Sources\s*\n[\s\S]*$/i, "").trim();
}

/**
 * Turn citation markers like [S3] or [S1][S9] into markdown links (#cite-3) so the
 * markdown renderer hands them to our custom <a> component.
 */
export function linkCitations(markdown) {
  return markdown.replace(/\[S(\d+)\](?!\()/g, (_, n) => `[S${n}](#cite-${n})`);
}

export function prepareReport(report) {
  return linkCitations(stripSourcesSection(report));
}

/** Parse "## Heading" sections for the table of contents. */
export function extractHeadings(report) {
  return stripSourcesSection(report)
    .split("\n")
    .map((l) => l.match(/^##\s+(.+?)\s*$/))
    .filter(Boolean)
    .map((m) => ({ text: m[1], id: slugify(m[1]) }));
}

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function hostname(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** Only allow http(s) links from the backend to be clickable. */
export function safeUrl(url) {
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : null;
  } catch {
    return null;
  }
}

export function wordCount(text) {
  return (text.match(/\b\w+\b/g) || []).length;
}

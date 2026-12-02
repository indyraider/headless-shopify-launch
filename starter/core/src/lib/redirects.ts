/* One-hop redirect lookup. Rules come from redirects.json, a list shaped like a
   Shopify URL-redirect export: [{ "from": "/old", "to": "/new" }]. */

export interface Redirect {
  from: string;
  to: string;
}

const normalise = (p: string) => (p.replace(/\/+$/, '') || '/').toLowerCase();

export function buildRedirectMap(rules: Redirect[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const r of rules) {
    if (typeof r?.from === 'string' && typeof r?.to === 'string' && r.from && r.to) {
      map.set(normalise(r.from), r.to);
    }
  }
  return map;
}

/* Returns the target, or null. A rule that points at itself is ignored, so a bad
   export row cannot loop. Targets are not looked up again: one hop only. */
export function lookupRedirect(map: Map<string, string>, pathname: string): string | null {
  const to = map.get(normalise(pathname));
  if (!to || normalise(to) === normalise(pathname)) return null;
  return to;
}

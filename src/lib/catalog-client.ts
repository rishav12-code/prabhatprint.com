"use client";
/** One in-flight /api/catalog request shared by every component; cached for 60s. */
let cache: { at: number; data: any } | null = null;
let inflight: Promise<any> | null = null;
export function loadCatalog(force = false): Promise<any> {
  if (!force && cache && Date.now() - cache.at < 60_000) return Promise.resolve(cache.data);
  if (inflight) return inflight;
  inflight = fetch("/api/catalog", { cache: "no-store" }).then(r => r.json()).then(d => { cache = { at: Date.now(), data: d }; inflight = null; return d; }).catch(e => { inflight = null; throw e; });
  return inflight;
}
export function invalidateCatalog() { cache = null; }

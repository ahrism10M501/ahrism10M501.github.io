// GoatCounter: 창을 열 때마다 그 주소를 세고, 공개 카운터로 방문 수를 읽는다.
// 읽기는 GoatCounter 설정의 "Allow adding visitor counts on your website" 가 켜져 있어야 된다.
// 꺼져 있으면(403) 숫자를 숨긴다.
import { SITE } from "../data/site";

const BASE = `https://${SITE.goatcounter}.goatcounter.com`;
const SKIP_KEY = "skipgc"; // count.js 가 보는 키: 't' 면 세지 않는다

declare global {
  interface Window {
    goatcounter?: { count?: (vars: Record<string, unknown>) => void; filter?: () => string | false };
  }
}

let lastCounted = location.pathname;

/** 데스크톱 안에서 주소가 바뀌었을 때 (첫 페이지는 count.js 가 알아서 센다) */
export function countView(path: string, title: string) {
  if (path === lastCounted) return;
  lastCounted = path;
  const send = () => window.goatcounter?.count?.({ path, title });
  if (window.goatcounter?.count) send();
  else setTimeout(send, 1500); // 스크립트가 아직이면 한 번만 더 시도
}

export const isSkippingMe = () => localStorage.getItem(SKIP_KEY) === "t";
export function setSkipMe(skip: boolean) {
  skip ? localStorage.setItem(SKIP_KEY, "t") : localStorage.removeItem(SKIP_KEY);
}

// ── 읽기 ──
const CACHE_KEY = "ahrism:stats";
const TTL = 10 * 60 * 1000;
let disabled = false;

type Cache = Record<string, { v: number | null; at: number }>;
const readCache = (): Cache => {
  try { return JSON.parse(sessionStorage.getItem(CACHE_KEY) || "{}"); } catch { return {}; }
};

/** 방문 수. path 는 "/posts/2026/nn1/" 또는 "TOTAL". 못 읽으면 null. */
export async function visits(path: string, start?: "week" | "month" | "year"): Promise<number | null> {
  if (disabled) return null;
  const key = `${path}|${start ?? ""}`;
  const cache = readCache();
  if (cache[key] && Date.now() - cache[key].at < TTL) return cache[key].v;
  // 전체도 시작일을 붙여서 묻는다: 날짜 없는 주소는 GoatCounter 캐시에 오래된 값이 남을 수 있다
  const url = `${BASE}/counter/${path === "TOTAL" ? "TOTAL" : encodeURIComponent(path)}.json?start=${start ?? SITE.goatcounterSince}`;
  let v: number | null = null;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (r.status === 403) disabled = true; // 공개 카운터가 꺼져 있다
    if (r.ok) v = Number(String((await r.json()).count).replace(/[^\d]/g, "")) || 0;
    else if (r.status === 404) v = 0; // 아직 아무도 안 본 주소
  } catch {
    return null;
  }
  cache[key] = { v, at: Date.now() };
  try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(cache)); } catch { /* 무시 */ }
  return v;
}

export const dashboardUrl = BASE;

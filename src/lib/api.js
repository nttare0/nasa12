// NASA Open API client.
// The API key is stored only in the browser (localStorage) and read at call time.

const API_BASE = 'https://api.nasa.gov';
// NASA retired the legacy api.nasa.gov/planetary/apod endpoint on 2026-12-01;
// APOD now lives on the science.nasa.gov WordPress API (same api.nasa.gov keys).
const APOD_BASE = 'https://science.nasa.gov/wp-json/wp/v2/apod-basic';
const KEY_STORAGE = 'nasaApiKey';

// Built-in key — used when the visitor hasn't saved their own in Settings.
const DEFAULT_API_KEY = 'FWLCb8FqGzwWDHtgNrLb8JRqR8tbGpNNbgwfdDmC';

export function getApiKey() {
  try {
    const saved = localStorage.getItem(KEY_STORAGE);
    if (saved && saved.trim()) return saved.trim();
  } catch {
    // localStorage unavailable (private mode) — fall through to the built-in key.
  }
  return DEFAULT_API_KEY;
}

export function getSavedApiKey() {
  try {
    return localStorage.getItem(KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function saveApiKey(key) {
  try {
    if (key && key.trim()) {
      localStorage.setItem(KEY_STORAGE, key.trim());
    } else {
      localStorage.removeItem(KEY_STORAGE);
    }
  } catch {
    // Ignore storage errors; the key still works for this session via the input.
  }
}

// NASA's backend sometimes hangs with no response — never let the UI wait forever.
const REQUEST_TIMEOUT_MS = 15000;

async function requestJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let res;
  try {
    res = await fetch(url, { signal: controller.signal });
  } catch (err) {
    if (err && (err.name === 'AbortError' || err.name === 'TimeoutError')) {
      throw new Error(
        "NASA's API timed out without a response. Their servers may be down — try again in a few minutes."
      );
    }
    throw new Error('Could not reach the NASA API. Check your internet connection and try again.');
  } finally {
    clearTimeout(timer);
  }
  if (res.status === 429) {
    throw new Error(
      'NASA API rate limit reached (free keys allow about 1,000 requests/hour). ' +
        'Wait a moment and try again, or add a different free key in Settings.'
    );
  }
  if (!res.ok) {
    let msg = '';
    try {
      const body = await res.json();
      if (body) {
        msg =
          body.msg ||
          body.message ||
          body.error?.message ||
          body.error?.msg ||
          (typeof body.error === 'string' ? body.error : '') ||
          '';
      }
    } catch {
      // Non-JSON body — fall through to the status-based message.
    }
    if (!msg) {
      msg =
        res.status >= 500
          ? `NASA's API is temporarily unavailable (HTTP ${res.status}). Try again in a few minutes.`
          : `NASA API request failed (HTTP ${res.status}). Please try again later.`;
    }
    throw new Error(msg);
  }
  const data = await res.json();
  if (data && data.code && data.msg) throw new Error(data.msg);
  return data;
}

/**
 * The new APOD API returns a JSON array for list routes (a single object for
 * the /{YYMMDD} route), and for images `url` points at an HTML article page
 * while `hdurl` holds the actual image file — swap them so <img src> works.
 */
function normalizeApod(item) {
  if (!item) return null;
  if (item.media_type === 'image' && item.hdurl) return { ...item, url: item.hdurl };
  return { ...item };
}

// Legacy APOD date code: "2026-12-13" → "261213" (the new API's date routes
// and date_from/date_to filters use YYMMDD).
function toLegacyDate(dateStr) {
  const [y, m, d] = dateStr.split('-');
  return `${y.slice(2)}${m}${d}`;
}

/** Fetch APOD for a single date (YYYY-MM-DD). */
export async function fetchApod(dateStr) {
  let url;
  if (dateStr) {
    url = `${APOD_BASE}/${toLegacyDate(dateStr)}?api_key=${encodeURIComponent(getApiKey())}`;
  } else {
    url = `${APOD_BASE}/?api_key=${encodeURIComponent(getApiKey())}&per_page=1`;
  }
  const data = await requestJson(url);
  const item = Array.isArray(data) ? data[0] : data;
  if (!item) throw new Error('No picture found for that date.');
  return normalizeApod(item);
}

/** Fetch APOD for a date range (one filtered query, paginated 25 at a time). */
export async function fetchApodRange(startStr, endStr) {
  const base =
    `${APOD_BASE}/?api_key=${encodeURIComponent(getApiKey())}` +
    `&date_from=${toLegacyDate(startStr)}&date_to=${toLegacyDate(endStr)}`;
  const items = [];
  // per_page is capped at 25 by the API — page through for wider ranges.
  for (let page = 1; page <= 4; page++) {
    const data = await requestJson(`${base}&per_page=25&page=${page}`);
    const batch = Array.isArray(data) ? data : [];
    items.push(...batch);
    if (batch.length < 25) break;
  }
  const results = items
    .filter((it) => it.media_type === 'image' && (it.hdurl || it.url))
    .map((it) => ({
      date: it.date,
      title: it.title,
      url: it.hdurl || it.url,
      hdurl: it.hdurl || it.url
    }));
  // Newest first.
  results.sort((a, b) => (a.date < b.date ? 1 : -1));
  return results;
}

/**
 * NASA archived the Mars Rover Photos API in October 2025 (the service behind
 * it was decommissioned) — there is no replacement endpoint, so fail fast
 * with the real reason instead of calling a dead URL.
 */
export async function fetchMarsPhotos() {
  throw new Error(
    'NASA retired the Mars Rover Photos API in October 2025 — the service is permanently offline. ' +
      'Rover photos remain available on the NASA website.'
  );
}

export async function fetchNeoFeed(startStr, endStr) {
  const url = `${API_BASE}/neo/rest/v1/feed?start_date=${encodeURIComponent(startStr)}&end_date=${encodeURIComponent(endStr)}&api_key=${encodeURIComponent(getApiKey())}`;
  const data = await requestJson(url);
  const byDate = data.near_earth_objects || {};
  const all = Object.values(byDate).flat();
  // Largest first.
  all.sort(
    (a, b) =>
      b.estimated_diameter.kilometers.estimated_diameter_max -
      a.estimated_diameter.kilometers.estimated_diameter_max
  );
  const hazardousCount = all.filter((o) => o.is_potentially_hazardous_asteroid).length;
  return {
    total: data.element_count ?? all.length,
    hazardousCount,
    objects: all.slice(0, 20)
  };
}

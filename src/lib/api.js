// NASA Open API client.
// The API key is stored only in the browser (localStorage) and read at call time.

const API_BASE = 'https://api.nasa.gov';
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

async function requestJson(url) {
  const res = await fetch(url);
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

/** Fetch APOD for a single date (YYYY-MM-DD). Omit date for today. */
export async function fetchApod(dateStr) {
  let url = `${API_BASE}/planetary/apod?api_key=${encodeURIComponent(getApiKey())}`;
  if (dateStr) url += `&date=${encodeURIComponent(dateStr)}`;
  return requestJson(url);
}

/**
 * Fetch APOD for a date range. The APOD endpoint does not support ranges,
 * so we request each day. Requests run in small parallel batches to keep
 * the UI responsive without hammering the rate limit.
 */
export async function fetchApodRange(startStr, endStr) {
  const dates = [];
  let cur = startStr;
  while (cur <= endStr) {
    dates.push(cur);
    const d = new Date(cur + 'T00:00:00');
    d.setDate(d.getDate() + 1);
    cur = d.toISOString().split('T')[0];
  }

  const results = [];
  const BATCH = 5;
  for (let i = 0; i < dates.length; i += BATCH) {
    const batch = dates.slice(i, i + BATCH);
    const settled = await Promise.allSettled(batch.map((d) => fetchApod(d)));
    for (const r of settled) {
      if (r.status === 'fulfilled' && r.value && r.value.media_type === 'image' && r.value.url) {
        results.push({
          date: r.value.date,
          title: r.value.title,
          url: r.value.url,
          hdurl: r.value.hdurl
        });
      }
    }
  }
  // Newest first.
  results.sort((a, b) => (a.date < b.date ? 1 : -1));
  return results;
}

export async function fetchMarsPhotos({ rover, camera, earthDate }) {
  let url = `${API_BASE}/mars-photos/api/v1/rovers/${encodeURIComponent(rover)}/photos?earth_date=${encodeURIComponent(earthDate)}&api_key=${encodeURIComponent(getApiKey())}`;
  if (camera) url += `&camera=${encodeURIComponent(camera)}`;
  const data = await requestJson(url);
  return data.photos || [];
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

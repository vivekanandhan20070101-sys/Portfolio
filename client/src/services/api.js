const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

/**
 * Static-host mode (GitHub Pages without a deployed backend): there is no
 * same-origin API, so requests would only produce 405 console errors.
 * Detect that case and fail cleanly in-process instead of fetching.
 */
export const API_OFFLINE = !API_BASE
  && typeof window !== 'undefined'
  && window.location.hostname.endsWith('github.io');

const offlineError = () => {
  const e = new Error('Live backend is not connected to this static preview yet.');
  e.offline = true;
  return e;
};

export const apiUrl = path => (/^https?:\/\//i.test(path || '') ? path : `${API_BASE}${path}`);

async function parse(res) {
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data;
}

export async function apiGet(path) {
  if (API_OFFLINE) throw offlineError();
  return parse(await fetch(apiUrl(path), { credentials: 'include' }));
}

export async function apiSend(path, { method = 'GET', body, isForm = false } = {}) {
  if (API_OFFLINE) throw offlineError();
  const res = await fetch(apiUrl(path), {
    method,
    credentials: 'include',
    headers: isForm ? undefined : { 'Content-Type': 'application/json' },
    body: isForm ? body : body === undefined ? undefined : JSON.stringify(body),
  });
  return parse(res);
}

/** Upload with progress (0-100 callbacks) via XMLHttpRequest. */
export function apiUpload(path, formData, onProgress) {
  if (API_OFFLINE) return Promise.reject(offlineError());
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', apiUrl(path));
    xhr.withCredentials = true;
    xhr.upload.onprogress = e => {
      if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      try {
        const data = xhr.responseText ? JSON.parse(xhr.responseText) : null;
        if (xhr.status >= 200 && xhr.status < 300) resolve(data);
        else reject(new Error(data?.error || `Upload failed (${xhr.status})`));
      } catch { reject(new Error('Upload failed')); }
    };
    xhr.onerror = () => reject(new Error('Network error during upload'));
    xhr.send(formData);
  });
}

export const fmtDate = iso => {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d) ? '—' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const isPdfUrl = url => /\.pdf($|\?)/i.test(url || '');

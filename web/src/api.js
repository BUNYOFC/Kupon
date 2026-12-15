const KEYS = { business: 'kupon.businessToken', customer: 'kupon.customerToken' };

export const tokens = {
  get: (role) => localStorage.getItem(KEYS[role]),
  set: (role, token) => localStorage.setItem(KEYS[role], token),
  clear: (role) => localStorage.removeItem(KEYS[role]),
};

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** Calls the API with the role's token; on 401 the stale token is dropped. */
export async function api(path, { method = 'GET', body, role } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = role && tokens.get(role);
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && role) tokens.clear(role);
    throw new ApiError(res.status, data.error || 'Bir hata oluştu.');
  }
  return data;
}

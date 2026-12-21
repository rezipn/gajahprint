// Klien Supabase ringan lewat REST (PostgREST + Auth + Storage), tanpa dependency tambahan.
// Aktif hanya bila VITE_SUPABASE_URL dan publishable/anon key diisi di .env.
// Publishable key (sb_publishable_...) BUKAN JWT: kirim hanya lewat header `apikey`.
// Header Authorization hanya untuk access token user hasil login. JANGAN pakai secret/service_role di sini.
const URL_ = ((import.meta as any).env?.VITE_SUPABASE_URL as string | undefined)?.replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');
const API_KEY = ((import.meta as any).env?.VITE_SUPABASE_PUBLISHABLE_KEY || (import.meta as any).env?.VITE_SUPABASE_ANON_KEY) as string | undefined;
export const supabaseEnabled = Boolean(URL_ && API_KEY);
export type Session = { access_token: string; refresh_token?: string; user: { id: string; email?: string; user_metadata?: any; app_metadata?: any; identities?: { provider?: string }[] } };
const SKEY = 'zeeprint-supabase-session';
export const loadSession = (): Session | null => { try { return JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch { return null; } };
export const saveSession = (s: Session | null) => s ? localStorage.setItem(SKEY, JSON.stringify(s)) : localStorage.removeItem(SKEY);
async function req(path: string, init: RequestInit = {}, token?: string) {
  const headers: Record<string, string> = { apikey: API_KEY!, 'Content-Type': 'application/json', ...((init.headers || {}) as Record<string, string>) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const r = await fetch(`${URL_}${path}`, { ...init, headers });
  const text = await r.text(); let data: any = null; try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!r.ok) throw new Error(data?.message || data?.msg || data?.error_description || data?.hint || `Supabase error ${r.status}`);
  return data;
}
export const sbSelect = (table: string, query = 'select=*', token?: string) => req(`/rest/v1/${table}?${query}`, {}, token);
export const sbInsert = (table: string, rows: any, token?: string) => req(`/rest/v1/${table}`, { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify(rows) }, token);
export const sbUpdate = (table: string, query: string, patch: any, token?: string) => req(`/rest/v1/${table}?${query}`, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify(patch) }, token);
export const sbDelete = (table: string, query: string, token?: string) => req(`/rest/v1/${table}?${query}`, { method: 'DELETE', headers: { Prefer: 'return=representation' } }, token);
export async function sbAuth(mode: 'login' | 'daftar', email: string, password: string, name?: string): Promise<Session> {
  const data = mode === 'daftar'
    ? await req('/auth/v1/signup', { method: 'POST', body: JSON.stringify({ email, password, data: { full_name: name } }) })
    : await req('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email, password }) });
  if (!data?.access_token) throw new Error('Akun dibuat, cek email untuk konfirmasi lalu login.');
  saveSession(data); return data;
}
export async function sbUploadDesign(file: File, userId: string, token: string) {
  const path = `${userId}/${Date.now()}-${file.name.replace(/[^\w.\-]+/g, '_')}`;
  const r = await fetch(`${URL_}/storage/v1/object/design-files/${path}`, { method: 'POST', headers: { apikey: API_KEY!, Authorization: `Bearer ${token}`, 'Content-Type': file.type || 'application/octet-stream' }, body: file });
  if (!r.ok) throw new Error('Upload desain gagal (' + r.status + ')');
  return path;
}

export async function sbGoogleEnabled(): Promise<boolean> {
  if (!supabaseEnabled) return false;
  try { const s = await req('/auth/v1/settings'); return Boolean(s?.external?.google); } catch { return false; }
}
export function sbGoogleUrl(): string {
  const redirect = window.location.origin + window.location.pathname;
  return `${URL_}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(redirect)}`;
}
export async function sbResetPassword(email: string) {
  // redirect_to harus URL dasar yang terdaftar di Supabase Auth Redirect URLs.
  // Token recovery kembali sebagai hash (#access_token=...&type=recovery) dan
  // aplikasi yang mengarahkannya ke halaman Buat Password.
  const redirect = window.location.origin + window.location.pathname;
  return req('/auth/v1/recover?redirect_to=' + encodeURIComponent(redirect), { method: 'POST', body: JSON.stringify({ email }) });
}
export const sbUpdatePassword = (password: string, token: string) =>
  req('/auth/v1/user', { method: 'PUT', body: JSON.stringify({ password }) }, token);
export const sbUser = (token: string) => req('/auth/v1/user', {}, token);
export function parseOAuthCallback(): { session?: any; error?: string; type?: string } | null {
  const hash = window.location.hash.replace(/^#\/?/, '');
  const hp = new URLSearchParams(hash);
  const qp = new URLSearchParams(window.location.search);
  const err = hp.get('error_description') || qp.get('error_description') || hp.get('error') || qp.get('error');
  const type = hp.get('type') || qp.get('type') || undefined;
  if (err) return { error: decodeURIComponent(err.replace(/\+/g, ' ')), type };
  const access_token = hp.get('access_token');
  if (!access_token) return null;
  return { type, session: { access_token, refresh_token: hp.get('refresh_token') || '', expires_in: Number(hp.get('expires_in') || 3600), token_type: hp.get('token_type') || 'bearer', user: null } };
}

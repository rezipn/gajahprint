// Klien Supabase ringan lewat REST (PostgREST + Auth + Storage), tanpa dependency tambahan.
// Aktif hanya bila VITE_SUPABASE_URL dan publishable/anon key diisi di .env.
// Publishable key (sb_publishable_...) BUKAN JWT: kirim hanya lewat header `apikey`.
// Header Authorization hanya untuk access token user hasil login. JANGAN pakai secret/service_role di sini.
const URL_ = ((import.meta as any).env?.VITE_SUPABASE_URL as string | undefined)?.replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');
const API_KEY = ((import.meta as any).env?.VITE_SUPABASE_PUBLISHABLE_KEY || (import.meta as any).env?.VITE_SUPABASE_ANON_KEY) as string | undefined;
export const supabaseEnabled = Boolean(URL_ && API_KEY);
export type Session = { access_token: string; refresh_token?: string; user: { id: string; email?: string; user_metadata?: any } };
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
export const sbDelete = (table: string, query: string, token?: string) => req(`/rest/v1/${table}?${query}`, { method: 'DELETE' }, token);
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

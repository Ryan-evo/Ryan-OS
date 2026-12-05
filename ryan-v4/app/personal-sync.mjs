const {public: publicBuild, personalProject, personalKey} = document.documentElement.dataset;
export const personalSync = publicBuild === 'true' && Boolean(personalProject && personalKey);
const sessionKey = 'ryan-os-personal-session:' + personalProject;
let memorySession;
let pendingRefresh;

function session() {
  try { return JSON.parse(localStorage.getItem(sessionKey)) || memorySession; }
  catch { return memorySession; }
}

function saveSession(value) {
  memorySession = value;
  try {
    if (value) localStorage.setItem(sessionKey, JSON.stringify(value));
    else localStorage.removeItem(sessionKey);
  } catch {}
}

export function hasPersonalSession() {
  return personalSync && Boolean(session()?.refresh);
}

async function request(path, options = {}) {
  return fetch(new URL(path, personalProject), {
    ...options, credentials: 'omit', cache: 'no-store', redirect: 'error',
    signal: AbortSignal.timeout(20000),
    headers: {apikey: personalKey, ...options.headers},
  });
}

async function exchange(grant, body) {
  const reply = await request('/auth/v1/token?grant_type=' + grant, {
    method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body),
  });
  if (!reply.ok) {
    if (grant === 'refresh_token' && [400, 401, 403].includes(reply.status)) saveSession(null);
    throw new Error(grant === 'password' ? '登录未通过。请核对个人账号后重试。' : '个人登录已失效或暂不可用，请重试。');
  }
  const {access_token: access, refresh_token: refresh, expires_in: lifetime} = await reply.json();
  if (!access || !refresh || !Number.isFinite(lifetime) || lifetime <= 0) throw new Error('登录响应无效。');
  const value = {access, refresh, expires: Date.now() + lifetime * 1000};
  saveSession(value);
  return value;
}

function withSessionLock(run) {
  return navigator.locks ? navigator.locks.request('ryan-personal-session', run) : run();
}

export function signInPersonal(email, password) {
  return withSessionLock(() => exchange('password', {email, password}));
}

async function accessToken(rejected) {
  const current = session();
  if (current?.access && current.access !== rejected && current.expires > Date.now() + 30000) return current.access;
  pendingRefresh ??= withSessionLock(async () => {
    const latest = session();
    if (latest?.access && latest.access !== rejected && latest.expires > Date.now() + 30000) return latest.access;
    if (!latest?.refresh) throw new Error('请先登录个人题库。');
    return (await exchange('refresh_token', {refresh_token: latest.refresh})).access;
  }).finally(() => { pendingRefresh = undefined; });
  return pendingRefresh;
}

export async function readPersonalResource(path) {
  if (!personalSync || !/^(install\.json|parts\/[0-9a-f]{64}\.bin)$/.test(path)) {
    throw new Error('个人资料地址无效。');
  }
  const get = token => request('/storage/v1/object/authenticated/ryan-os-personal/' + path, {
    headers: {Authorization: 'Bearer ' + token},
  });
  const token = await accessToken();
  let reply = await get(token);
  if (reply.status === 401) reply = await get(await accessToken(token));
  if (!reply.ok) throw new Error('无法读取个人学习资料，请确认账号访问权限后重试。');
  return reply;
}

const reply = (status, body, headers = {}) => Response.json(body, { status, headers: { 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff', ...headers } });
const invalid = () => reply(400,{error:'invalid_request'});
const unavailable = () => reply(503,{error:'storage_unavailable'});
const hex = bytes => Array.from(bytes, x => x.toString(16).padStart(2,'0')).join('');

async function readBody(request) {
  if (!request.body || Number(request.headers.get('Content-Length')) > 24576) return null;
  const reader = request.body.getReader();
  const bytes = new Uint8Array(24576);
  let size = 0;
  try {
    for (;;) {
      const {done,value} = await reader.read();
      if (done) break;
      if (size+value.length > bytes.length) { await reader.cancel(); return null; }
      bytes.set(value,size);
      size += value.length;
    }
    return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,size)));
  } catch { return null; }
}

async function contact(request, db, ctx) {
  const now = Math.floor(Date.now()/1000);
  const start = now - now%600;
  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  const digest = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(`${start}:${ip}`));
  const row = await db.prepare(`INSERT INTO contact_rate_limits (source_key, window_start, attempts) VALUES (?1, ?2, 1)
    ON CONFLICT(source_key, window_start) DO UPDATE SET attempts = attempts + 1 RETURNING attempts`)
    .bind(hex(new Uint8Array(digest)),start).first();
  if (!row?.attempts) return unavailable();
  if (row.attempts > 5) return reply(429,{error:'rate_limited'},{'Retry-After':String(start+600-now)});
  if (row.attempts === 1) ctx.waitUntil(db.prepare('DELETE FROM contact_rate_limits WHERE window_start < ?').bind(start-600).run());
  if (request.headers.get('Origin') !== new URL(request.url).origin || !/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type')||'')) return invalid();
  const data = await readBody(request);
  if (!data || typeof data.email !== 'string' || typeof data.message !== 'string' || Object.keys(data).length !== 2) return invalid();
  const email = data.email.trim(), message = data.message.trim();
  if (email.length>254 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email) || !message || [...message].length>4000 || /\0/.test(message+email)) return invalid();
  const result = await db.prepare('INSERT INTO shipsite_contact_messages (id,email,message,created_at,path,payload) VALUES (?,?,?,?,?,?)')
    .bind('msg_'+hex(crypto.getRandomValues(new Uint8Array(8))),email,message,new Date().toISOString(),
      '/contact/',JSON.stringify({name:'',email,message})).run();
  return result.success ? reply(201,{ok:true}) : unavailable();
}

async function events(request, db) {
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return invalid();
  const data = await readBody(request);
  if (!data || typeof data.name !== 'string' || !/^[a-z][a-z0-9_]{1,39}$/.test(data.name) || ['checkout_started','purchase'].includes(data.name)) return invalid();
  if (typeof data.path !== 'string' || !/^\/[a-zA-Z0-9/_-]{0,199}$/.test(data.path)) return invalid();
  const props = {};
  for (const [key,value] of Object.entries(data.props || {})) {
    if (!/^(probe|retry|entrance|ref|sample|demo|offer_id|plan_id|site_version_id|utm_source|utm_medium|utm_campaign|utm_content|tool|tool_id|capability|operation|reason|error|source|device|where|moment|offer|variant|experiment|plan|product|referrer_host|duration_ms|step|mode|kind|result|status)$/.test(key)) continue;
    if (typeof value === 'boolean' || typeof value === 'number' || (typeof value === 'string' && /^[a-z0-9._: /-]{1,120}$/i.test(value))) props[key] = value;
  }
  if (request.headers.get('x-shipsite-probe')==='1' || request.headers.has('x-shipsite-qa-visit')) props.probe=1;
  const id = 'evt_'+hex(crypto.getRandomValues(new Uint8Array(8)));
  const result = await db.prepare('INSERT INTO shipsite_events (id,name,path,props,occurred_at,sid) VALUES (?,?,?,?,?,?)')
    .bind(id,data.name,data.path,JSON.stringify(props),new Date().toISOString(),'').run();
  return result.success ? reply(200,{ok:true}) : unavailable();
}

export async function api(request,env,ctx) {
  const path = new URL(request.url).pathname;
  if (path !== '/api/_site/contact' && path !== '/api/_site/events') return null;
  if (request.method !== 'POST') return reply(405,{error:'method_not_allowed'},{Allow:'POST'});
  try {
    return path === '/api/_site/contact' ? await contact(request,env.DB,ctx) : await events(request,env.DB);
  } catch { return unavailable(); }
}

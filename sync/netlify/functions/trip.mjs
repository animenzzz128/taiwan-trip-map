// Shared itinerary. GET ?v=N -> current state (or {v} when nothing is newer). POST {base,mine} -> merges and returns the new state.
import { getStore } from '@netlify/blobs';
import lib from '../functions-merge.cjs';
const { merge, same } = lib;
const DAYS = ['d24', 'd25', 'd26', 'd27', 'd28', 'd29'];
const ALLOW = ['https://animenzzz128.github.io', 'http://localhost:4173'];
const bad = m => { throw Object.assign(new Error(m), { status: 400 }) };
function tidy(s) { // accept only the shape the page writes
  if (!s || typeof s !== 'object' || !s.days || typeof s.days !== 'object') bad('shape');
  const o = { days: {}, custom: {} };
  for (const d of DAYS) {
    const a = s.days[d]; if (!Array.isArray(a) || a.length > 80) bad('day');
    const seen = new Set();
    o.days[d] = a.map(x => { if (!x || !/^[a-z0-9]{1,30}$/.test(x.id) || !/^(\d\d:\d\d)?$/.test(x.t ?? '')) bad('stop'); return x.k && x.t ? { id: x.id, t: x.t, k: 1 } : { id: x.id, t: x.t ?? '' } })
      .filter(x => !seen.has(x.id) && seen.add(x.id));
  }
  const ks = Object.keys(s.custom || {}); if (ks.length > 200) bad('places');
  for (const k of ks) {
    const c = s.custom[k]; if (!/^u[a-z0-9]{1,29}$/.test(k) || !c || !Number.isFinite(c.lat) || !Number.isFinite(c.lng)) bad('place');
    o.custom[k] = { n: String(c.n || '').slice(0, 60), c: String(c.c || '').slice(0, 10), city: String(c.city || '').slice(0, 4), lat: c.lat, lng: c.lng, note: String(c.note || '').slice(0, 300), h: /^\d\d:\d\d-\d\d:\d\d$/.test(c.h || '') ? c.h : '', p: /^lh\d\/[\w-]+\/[\w\/-]{20,500}$/.test(c.p || '') ? c.p : '' };
  }
  return o;
}
// Every edit is first stored under its own key, then folded into 'now'. Two writers can still overwrite each
// other's 'now', but the edit's own key survives, so the next pass sees it is missing and folds it in again.
const stamp = id => parseInt(id.split('-')[0], 36);
async function settle(store) {
  for (let i = 0; i < 12; i++) {
    const [got, listed] = await Promise.all([store.getWithMetadata('now', { type: 'json' }), store.list({ prefix: 'op/' })]);
    const cur = got?.data, done = new Set(cur?.ops || []), ids = listed.blobs.map(b => b.key.slice(3)), todo = ids.filter(id => !done.has(id)).sort();
    if (!todo.length) {
      const old = ids.filter(id => stamp(id) < Date.now() - 300000);
      if (old.length) await Promise.all(old.slice(0, 20).map(id => store.delete('op/' + id)));
      return cur;
    }
    const ops = await Promise.all(todo.map(id => store.get('op/' + id, { type: 'json' })));
    let was = cur ? { days: cur.days, custom: cur.custom } : ops.find(Boolean)?.base; if (!was) return cur;
    let next = was; for (const o of ops) if (o) next = tidy(merge(o.base, o.mine, next));
    const n = (cur?.n || 0) + 1, at = Date.now();
    const doc = { v: n + '-' + Math.random().toString(36).slice(2, 8), n, at, ops: [...done].filter(id => stamp(id) > at - 1800000).concat(todo), ...next };
    const r = await store.setJSON('now', doc, got ? { onlyIfMatch: got.etag } : { onlyIfNew: true });
    if (r.modified) { await store.setJSON('h/' + n, { ...was, at }); if (n > 300) await store.delete('h/' + (n - 300)) } // earlier copies, for recovery
    await new Promise(r => setTimeout(r, 30 + Math.random() * 150));
  }
  return store.get('now', { type: 'json' });
}
// A Google Maps share link -> name and position. Only Google's own map addresses are ever opened.
const mapHost = u => u.protocol === 'https:' && (u.hostname === 'maps.app.goo.gl' || (u.hostname === 'goo.gl' && u.pathname.startsWith('/maps')) || /^(www\.|maps\.)?google\.(com|com\.tw|com\.hk)$/.test(u.hostname) && (u.hostname.startsWith('maps.') || u.pathname.startsWith('/maps')));
const inTW = (a, b) => a > 21.5 && a < 25.8 && b > 119 && b < 122.6;
async function openLink(link) {
  let u; try { u = new URL(link) } catch { bad('link') }
  let n = '';
  for (let i = 0; i < 6; i++) {
    if (!mapHost(u)) bad('link');
    const place = /\/place\/([^/@?]+)/.exec(u.pathname), q = u.searchParams.get('q') || u.searchParams.get('query');
    try { if (place) n = decodeURIComponent(place[1].replace(/\+/g, ' ')); else if (q && !/^[-\d., ]+$/.test(q)) n = q.split(/[,，]/)[0] } catch {}
    n = n.trim().slice(0, 60);
    const pin = /!3d(-?[\d.]+)!4d(-?[\d.]+)/.exec(u.href) || /^\s*(-?\d+\.\d+),\s*(-?\d+\.\d+)\s*$/.exec(q || '');
    if (pin && inTW(+pin[1], +pin[2])) return { n, lat: +pin[1], lng: +pin[2] };
    const r = await fetch(u, { redirect: 'manual', signal: AbortSignal.timeout(7000), headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130 Safari/537.36', 'accept-language': 'zh-TW' } });
    const to = r.headers.get('location');
    if (to) { u = new URL(to, u); continue }
    const m = /\[null,null,(-?\d+\.\d+),(-?\d+\.\d+)\]/.exec((await r.text()).slice(0, 2000000));
    return m && inTW(+m[1], +m[2]) ? { n, lat: +m[1], lng: +m[2] } : { n };
  }
  return { n };
}
// The main photo Google Maps shows for a place, matched by name and position.
async function findPhoto(name, at) {
  const [lat, lng] = at.split(',').map(Number); if (!name || !inTW(lat, lng)) bad('place');
  const get = async u => (await fetch(u, { signal: AbortSignal.timeout(8000), headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130 Safari/537.36', 'accept-language': 'zh-TW', 'accept-encoding': 'gzip' } })).text();
  const m = /href="(\/search\?tbm=map[^"]+)"/.exec(await get(`https://www.google.com/maps/search/${encodeURIComponent(name)}/@${lat},${lng},17z`)); if (!m) return {};
  const j = JSON.parse((await get('https://www.google.com' + m[1].replace(/&amp;/g, '&'))).replace(/^\)\]\}'\n?/, '')), list = [];
  (function dig(x, d) { if (!Array.isArray(x) || d > 6) return; if (typeof x[11] === 'string' && Array.isArray(x[9]) && typeof x[9][2] === 'number') list.push(x); else x.forEach(y => dig(y, d + 1)) })(j, 0);
  const pic = x => { if (typeof x === 'string') return /^https:\/\/(lh\d)\.googleusercontent\.com\/((?:p|gps-cs-s|grass-cs|gpms-cs-s)\/[\w\/-]+)/.exec(x); if (Array.isArray(x)) for (const y of x) { const r = pic(y); if (r) return r } return null };
  const near = list.map(e => ({ e, k: Math.hypot((e[9][3] - lng) * Math.cos(lat * Math.PI / 180), e[9][2] - lat) * 111.2 })).filter(o => o.k < .3).sort((a, b) => a.k - b.k);
  for (const o of near) { const r = pic(o.e); if (r) return { p: r[1] + '/' + r[2] } }
  return {};
}
const out = d => ({ v: d.v, at: d.at, days: d.days, custom: d.custom });
export default async req => {
  const origin = req.headers.get('origin') || '', head = { 'cache-control': 'no-store', vary: 'Origin' };
  if (ALLOW.includes(origin)) Object.assign(head, { 'access-control-allow-origin': origin, 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET,POST' });
  const send = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...head, 'content-type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...head, 'access-control-max-age': '86400' } });
  const url = new URL(req.url), store = getStore({ name: url.searchParams.get('room') === 'test' ? 'trip-test' : 'trip', consistency: 'strong' });
  try {
    if (url.searchParams.get('c') !== '2') return send({ error: 'reload' }, 409); // pages from before 12/23 don't know the new stops
    if (req.method === 'GET') {
      const photo = url.searchParams.get('photo');
      if (photo) return ALLOW.includes(origin) ? send(await findPhoto(photo.slice(0, 80), url.searchParams.get('at') || '')) : send({ error: 'origin' }, 403);
      const link = url.searchParams.get('link');
      if (link) return ALLOW.includes(origin) ? send(await openLink(link.slice(0, 2000))) : send({ error: 'origin' }, 403);
      const cur = await settle(store);
      if (!cur) return send({ v: 0 });
      return send(url.searchParams.get('v') === String(cur.v) ? { v: cur.v } : out(cur));
    }
    if (req.method !== 'POST') return send({ error: 'method' }, 405);
    if (!ALLOW.includes(origin)) return send({ error: 'origin' }, 403);
    const text = await req.text(); if (text.length > 200000) return send({ error: 'size' }, 413);
    let body; try { body = JSON.parse(text) } catch { bad('json') }
    const base = tidy(body?.base), mine = tidy(body?.mine);
    if (!same(base, mine)) await store.setJSON('op/' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10), { base, mine });
    const cur = await settle(store);
    return send(cur ? out(cur) : { v: 0 });
  } catch (e) { if (!e.status) console.error(e); return send({ error: e.status ? e.message : 'server' }, e.status || 500) }
};
export const config = { path: '/trip', rateLimit: { windowLimit: 150, windowSize: 60, aggregateBy: ['ip', 'domain'] } };

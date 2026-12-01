// demo-api.js — NovaHub sin servidor.
// Se carga antes de app.js y contesta en el navegador a las peticiones /api/… que haría el panel real.
// La interfaz es la de verdad; los datos están simulados y nada sale de este navegador.
(() => {
  'use strict';
  const D = window.__NH || {};
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const now = () => Date.now() / 1000;
  const T0 = now();
  const BOOT = T0 - (3 * 3600 + 47 * 60);
  const MEM_TOTAL = 33285996544, CPUS = 4, DISK_TOTAL = 237296533504, DISK_USED = 8267718656;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const hhmmss = (t = now()) => new Date(t * 1000).toLocaleTimeString('es-ES', { hour12: false });

  // ───────────── estado: servicios ─────────────
  const detail = (id) => clone((D[`/api/services/${id}`] || {}).body || {});
  const START_AGO = { 'web-personal': 3 * 3600 + 40 * 60, 'bot-de-discord': 60, 'api-de-tareas': 2 * 3600 + 5 * 60 };
  const BASE = {
    'web-personal': { mem: 21e6, cpu: 0.2 },
    'bot-de-discord': { mem: 5.4e6, cpu: 0.1 },
    'api-de-tareas': { mem: 18.5e6, cpu: 0.2 },
    'minecraft': { mem: 1.9e9, cpu: 6 },
    'jellyfin': { mem: 310e6, cpu: 1.2 },
  };
  const services = {};
  const order = [];
  ((D['/api/services'] || {}).body || { services: [] }).services.forEach((s) => {
    const d = Object.assign({}, s, detail(s.id));
    if (START_AGO[d.id]) { d.status = 'running'; d.started_at = T0 - START_AGO[d.id]; d.pid = 1000 + order.length * 37; }
    if (d.id === 'minecraft') { d.last_exit = 0; d.last_exit_at = T0 - 26 * 3600; }
    services[d.id] = d; order.push(d.id);
  });

  function view(s) {
    const v = clone(s);
    const run = v.status === 'running';
    const b = BASE[v.id] || { mem: 30e6, cpu: 0.5 };
    v.uptime = run ? now() - v.started_at : null;
    v.cpu = run ? +(b.cpu * rnd(0.6, 1.5)).toFixed(1) : null;
    v.memory = run ? Math.round(b.mem * rnd(0.95, 1.06)) : null;
    v.processes = run ? (v.id === 'bot-de-discord' ? 2 : 1) : null;
    v.listening = run ? (v.port ? true : null) : false;
    if (run && v.health_mode && v.health_mode !== 'off') v.health = { state: 'ok', at: now() - 8, ms: Math.round(rnd(1, 6)), detail: 'HTTP 200', fails: 0, ok_at: now() - 8 };
    if (!run) { v.health = null; v.pid = null; v.started_at = null; }
    return v;
  }

  // ───────────── consola: log de cada servicio ─────────────
  const logs = {}; const subs = {};
  const push = (id, text) => {
    (logs[id] = logs[id] || []).push(text);
    if (logs[id].length > 400) logs[id].shift();
    (subs[id] || []).forEach((fn) => fn(text + '\n'));
  };
  const ago = (s) => hhmmss(now() - s);
  logs['web-personal'] = ['Sirviendo /home/sergi/proyectos/web-personal en 127.0.0.1:8091 (producción)',
    ...Array.from({ length: 6 }, (_, i) => `192.168.1.${30 + i} GET ${['/', '/proyectos/', '/css/app.css', '/js/app.js', '/', '/favicon.svg'][i]} → 200`)];
  logs['bot-de-discord'] = ['conectado a Discord como NovaBot#4821', '3 comandos cargados: /ping, /estado, /tarea',
    `[${ago(52)}] comando /ping de @usuario7 → pong (31 ms)`, `[${ago(40)}] comando /ping de @usuario13 → pong (27 ms)`,
    `[${ago(21)}] comando /estado de @usuario4 → 3 de 5 servicios en marcha`];
  logs['api-de-tareas'] = ['API de tareas escuchando en :8092', `[${ago(300)}] GET /tareas → 200`, `[${ago(120)}] POST /tareas/12/hecha → 200`, `[${ago(30)}] GET /paneles/casa → 200`];
  logs['minecraft'] = ['[Server thread/INFO]: Stopping the server', '[Server thread/INFO]: Saving players', '[Server thread/INFO]: Saving worlds', '[Server thread/INFO]: ThreadedAnvilChunkStorage: All dimensions are saved', '— proceso terminado (código 0) —'];
  logs['jellyfin'] = ['— contenedor detenido —'];

  const GEN = {
    'web-personal': () => `192.168.1.${Math.floor(rnd(20, 60))} GET ${['/', '/proyectos/', '/proyectos/dice-throw/', '/css/app.css', '/data/now.json'][Math.floor(rnd(0, 5))]} → 200`,
    'bot-de-discord': () => {
      const u = `@usuario${Math.floor(rnd(2, 20))}`, r = Math.random();
      if (r < 0.6) return `[${hhmmss()}] comando /ping de ${u} → pong (${Math.floor(rnd(22, 48))} ms)`;
      if (r < 0.8) return `[${hhmmss()}] comando /estado de ${u} → ${runningCount()} de ${order.length} servicios en marcha`;
      return `[${hhmmss()}] comando /tarea de ${u} → tarea añadida al panel (+5 pts)`;
    },
    'api-de-tareas': () => `[${hhmmss()}] ${['GET /tareas', 'GET /paneles/casa', 'POST /tareas/' + Math.floor(rnd(10, 40)) + '/hecha', 'GET /ranking'][Math.floor(rnd(0, 4))]} → 200`,
    'minecraft': () => (Math.random() < 0.5 ? '[Server thread/INFO]: Autosave: saving 1 level' : `[Server thread/INFO]: ${['Steve', 'Alex', 'esquirol'][Math.floor(rnd(0, 3))]} joined the game`),
    'jellyfin': () => `[${hhmmss()}] [INF] Scheduled task «Scan Media Library» completed`,
  };
  const BOOT_LINES = {
    'minecraft': ['[Server thread/INFO]: Starting minecraft server version 1.21.4', '[Server thread/INFO]: Preparing level "world"', '[Server thread/INFO]: Done (11.8s)! For help, type "help"'],
    'jellyfin': ['Trying to pull docker.io/jellyfin/jellyfin:latest…', '[INF] Jellyfin version: 10.10.3', '[INF] Startup complete 0:00:04.2'],
    'web-personal': ['Sirviendo /home/sergi/proyectos/web-personal en 127.0.0.1:8091 (producción)'],
    'bot-de-discord': ['conectado a Discord como NovaBot#4821', '3 comandos cargados: /ping, /estado, /tarea'],
    'api-de-tareas': ['API de tareas escuchando en :8092'],
  };
  const runningCount = () => order.filter((id) => services[id].status === 'running').length;
  const tickers = {};
  const startTicker = (id) => {
    clearTimeout(tickers[id]);
    const loop = () => {
      if (!services[id] || services[id].status !== 'running') return;
      const g = GEN[id]; if (g) push(id, g());
      tickers[id] = setTimeout(loop, rnd(id === 'minecraft' ? 9000 : 2500, id === 'web-personal' ? 9000 : 6000));
    };
    tickers[id] = setTimeout(loop, rnd(1500, 4000));
  };
  order.forEach((id) => { if (services[id].status === 'running') startTicker(id); });

  // ───────────── actividad ─────────────
  const activity = [
    { at: T0 - 60, user: 'sergi', ip: '192.168.1.34', kind: 'servicio', text: 'Reinició «Bot de Discord»', service: 'bot-de-discord' },
    { at: T0 - 2 * 3600, user: 'sergi', ip: '192.168.1.34', kind: 'servicio', text: 'Encendió «API de tareas»', service: 'api-de-tareas' },
    { at: T0 - 3.6 * 3600, user: 'sistema', ip: '', kind: 'sistema', text: 'NovaHub arrancó: 2 servicios encendidos solos' },
    { at: T0 - 26 * 3600, user: 'sergi', ip: '192.168.1.34', kind: 'servicio', text: 'Apagó «Minecraft»', service: 'minecraft' },
    { at: T0 - 27 * 3600, user: 'sistema', ip: '', kind: 'copias', text: 'Copia de «Web personal» hecha (12 MB)', service: 'web-personal' },
  ];
  const act = (text, kind = 'servicio', service) => activity.unshift({ at: now(), user: 'sergi', ip: '192.168.1.34', kind, text, ...(service ? { service } : {}) });
  const KINDS = { servicio: 'Servicios', config: 'Configuración', copias: 'Copias', acceso: 'Acceso', usuarios: 'Usuarios', sistema: 'Sistema', apps: 'Apps' };

  // ───────────── gráficas ─────────────
  function metrics(range, sid) {
    const step = range === '24h' ? 300 : 10, span = range === '24h' ? 86400 : 3600;
    const to = Math.floor(now()), from = to - span, pts = [];
    const s = sid && services[sid];
    for (let t = from - (from % step) + step; t <= to; t += step) {
      const w = Math.sin(t / (range === '24h' ? 5400 : 420)) * 0.5 + 0.5, n = Math.sin(t / 37) * 0.15;
      if (s) {
        if (s.status !== 'running') continue;
        const b = BASE[sid] || { mem: 30e6, cpu: 0.5 };
        pts.push([t, +(b.cpu * (0.4 + w + n)).toFixed(2), Math.round(b.mem * (0.92 + w * 0.12))]);
      } else {
        pts.push([t, +(4 + w * 8 + n * 6).toFixed(1), Math.round(2.45e9 + w * 1.6e8)]);
      }
    }
    return s ? { range, step, from, to, points: pts, memory_limit: s.memory_limit || null } : { range, step, from, to, points: pts, mem_total: MEM_TOTAL, cpus: CPUS };
  }

  // ───────────── respuestas ─────────────
  const OK = (body, status = 200) => ({ status, body });
  const ERR = (msg, status = 400) => ({ status, body: { error: msg } });
  const DEMO_NO = (what) => ERR(`En la demo no se puede ${what}: aquí no hay un servidor de verdad.`);

  function system() {
    const t = now(), w = Math.sin(t / 420) * 0.5 + 0.5;
    const base = clone((D['/api/system'] || {}).body || {});
    return Object.assign(base, {
      hostname: 'mi-servidor', cpus: CPUS, mem_total: MEM_TOTAL, mem_used: Math.round(2.45e9 + w * 1.6e8),
      disk_total: DISK_TOTAL, disk_used: DISK_USED, uptime: t - BOOT, lan_ip: '192.168.1.20', user: 'sergi',
      load: [+(0.12 + w * 0.2).toFixed(2), 0.16, 0.14],
    });
  }

  function processes() {
    const g = [{ name: 'NovaHub (este panel)', kind: 'service', rss: 61e6, cpu: rnd(0.2, 1.1), count: 1 }];
    order.forEach((id) => { const v = view(services[id]); if (v.status === 'running') g.push({ name: v.name, kind: 'service', rss: v.memory, cpu: v.cpu, count: v.processes }); });
    g.push({ name: 'cloudflared', kind: 'app', rss: 38e6, cpu: rnd(0, 0.4), count: 1 },
      { name: 'tailscaled', kind: 'app', rss: 31e6, cpu: rnd(0, 0.2), count: 1 },
      { name: 'Ollama', kind: 'app', rss: 1.42e9, cpu: rnd(0, 3), count: 1 },
      { name: 'systemd-journald', kind: 'system', rss: 22e6, cpu: 0, count: 1 },
      { name: 'sshd', kind: 'system', rss: 8e6, cpu: 0, count: 2 });
    g.sort((a, b) => b.rss - a.rss);
    g.forEach((x) => { x.rss = Math.round(x.rss * rnd(0.97, 1.03)); x.cpu = +(+x.cpu).toFixed(1); });
    const used = system().mem_used;
    return { mem: { total: MEM_TOTAL, used, free: MEM_TOTAL - used - 3.1e9, cache: 3.1e9, swap_total: 2147483648, swap_used: 0 }, cpus: CPUS, load: system().load, groups: g };
  }

  function logSearch(id, q, errors, regex, cs) {
    const lines = logs[id] || [];
    const matches = [];
    let re = null;
    try { if (regex && q) re = new RegExp(q, cs ? 'g' : 'gi'); } catch { return ERR('Expresión regular inválida'); }
    lines.forEach((text, i) => {
      if (errors && !/error|warn|fail|exception/i.test(text)) return;
      if (!q) { matches.push({ file: 'actual', n: i + 1, text, spans: [] }); return; }
      if (re) { re.lastIndex = 0; const m = re.exec(text); if (m) matches.push({ file: 'actual', n: i + 1, text, spans: [[m.index, m.index + m[0].length]] }); return; }
      const hay = cs ? text : text.toLowerCase(), needle = cs ? q : q.toLowerCase(), at = hay.indexOf(needle);
      if (at >= 0) matches.push({ file: 'actual', n: i + 1, text, spans: [[at, at + q.length]] });
    });
    return OK({ matches: matches.slice(-200), total: matches.length, shown: Math.min(matches.length, 200), lines: lines.length });
  }

  function slugify(name) {
    return String(name).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'servicio';
  }

  function setStatus(id, on) {
    const s = services[id];
    if (on) {
      s.status = 'running'; s.started_at = now(); s.pid = 2000 + Math.floor(rnd(0, 7000));
      (BOOT_LINES[id] || [`${s.command || 'proceso'} arrancado`]).forEach((l) => push(id, l));
      startTicker(id);
    } else {
      s.status = 'stopped'; s.last_exit = 0; s.last_exit_at = now();
      push(id, '— proceso terminado (código 0) —');
    }
  }

  function route(method, url, body) {
    const p = url.pathname, q = url.searchParams;
    let m;
    if (p === '/api/me') {
      const me = clone((D['/api/me'] || {}).body || {});
      me.lock_on_reload = false; me.roadmap = false;
      if (me.user) { me.user.username = 'sergi'; me.user.name = 'Sergi'; }
      return OK(me);
    }
    if (p === '/api/login') return OK({ ok: true });
    if (p === '/api/logout') return OK({ ok: true });
    if (p === '/api/system') return OK(system());
    if (p === '/api/processes' && method === 'GET') return OK(processes());
    if ((m = p.match(/^\/api\/processes\/\d+\/kill$/))) return DEMO_NO('cerrar procesos del servidor');
    if (p === '/api/metrics') return OK(metrics(q.get('range') || '1h', q.get('service')));
    if (p === '/api/activity') {
      const sid = q.get('service');
      return OK({ entries: activity.filter((e) => !sid || e.service === sid), more: false, kinds: KINDS });
    }
    if (p === '/api/power/off' || p.startsWith('/api/updates/') || p === '/api/config/import') return DEMO_NO('hacer eso en el servidor');
    if (p === '/api/services' && method === 'GET') return OK({ services: order.map((id) => view(services[id])) });
    if (p === '/api/services' && method === 'POST') {
      if (!body || !String(body.name || '').trim()) return ERR('El campo «name» es obligatorio');
      let id = slugify(body.name); while (services[id]) id += '-2';
      const s = Object.assign(detail('minecraft'), {
        id, name: body.name, description: body.description || '', tags: typeof body.tags === 'string' ? body.tags.split(',').map((t) => t.trim()).filter(Boolean) : (body.tags || []),
        command: body.command || (body.image ? `exec podman run --rm -i --name novahub-${id} docker.io/${body.image}` : ''), cwd: body.cwd || `/home/sergi/proyectos/${id}`,
        port: body.port ? +body.port : null, kind: body.kind || 'process', image: body.image, autostart: !!body.autostart, restart_on_crash: !!body.restart_on_crash,
        memory_limit: body.memory_limit ? +body.memory_limit : null, created_at: now(), status: 'stopped', last_exit: null, last_exit_at: null,
      });
      services[id] = s; order.push(id); logs[id] = [];
      act(`Creó el servicio «${s.name}»`, 'config', id);
      return OK(view(s), 201);
    }
    if ((m = p.match(/^\/api\/services\/([a-z0-9-]+)(?:\/(.+))?$/))) {
      const id = m[1], action = m[2] || null, s = services[id];
      if (!s) return ERR('Servicio no encontrado', 404);
      if (!action) {
        if (method === 'GET') return OK(view(s));
        if (method === 'PUT') { Object.assign(s, body || {}); act(`Editó «${s.name}»`, 'config', id); return OK(view(s)); }
        if (method === 'DELETE') { delete services[id]; order.splice(order.indexOf(id), 1); act(`Borró «${s.name}»`, 'config'); return OK({ ok: true }); }
      }
      if (action === 'start') { if (s.status !== 'running') setStatus(id, true); act(`Encendió «${s.name}»`, 'servicio', id); return OK(view(s)); }
      if (action === 'stop') { if (s.status === 'running') setStatus(id, false); act(`Apagó «${s.name}»`, 'servicio', id); return OK(view(s)); }
      if (action === 'restart') { if (s.status === 'running') setStatus(id, false); setStatus(id, true); act(`Reinició «${s.name}»`, 'servicio', id); return OK(view(s)); }
      if (action === 'input') {
        const text = String((body && (body.text ?? body.input ?? body.line)) || '').trim();
        push(id, `> ${text}`);
        if (s.status !== 'running') push(id, '(el servicio está apagado: no hay nadie escuchando)');
        else if (id === 'minecraft' && text === 'list') push(id, '[Server thread/INFO]: There are 0 of a max of 20 players online:');
        else push(id, `(demo) recibido: ${text}`);
        return OK({ ok: true });
      }
      if (action === 'logs/clear') { logs[id] = []; (subs[id] || []).forEach((fn) => fn(null)); return OK({ ok: true }); }
      if (action === 'logs/search') return logSearch(id, (q.get('q') || '').trim(), q.get('errors') === '1', q.get('regex') === '1', q.get('case') === '1');
      if (action === 'files' || action === 'tasks' || action === 'git' || action === 'backups' || action === 'env') {
        if (method !== 'GET') return DEMO_NO('guardar cambios en el servidor');
        const key = `/api/services/${id}/${action}${action === 'env' ? '?file=.env' : action === 'files' ? '?path=' : ''}`;
        const f = D[key] || D[`/api/services/web-personal/${action}${action === 'env' ? '?file=.env' : action === 'files' ? '?path=' : ''}`];
        return f ? OK(clone(f.body)) : OK({});
      }
      return method === 'GET' ? OK({}) : DEMO_NO('hacer eso en el servidor');
    }
    // grabaciones del NovaHub real (plantillas, catálogo, documentación, ajustes…)
    if (method === 'GET') {
      const exact = D[p + url.search] || D[p];
      if (exact) return { status: exact.status, body: clone(exact.body) };
      if (p === '/api/docs/search') return OK({ results: [] });
      return OK({});
    }
    return DEMO_NO('guardar cambios en el servidor');
  }

  // ───────────── fetch y EventSource falsos ─────────────
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input, init = {}) => {
    const url = new URL(typeof input === 'string' ? input : input.url, location.href);
    if (!url.pathname.startsWith('/api/')) {
      if (url.pathname === '/' && init.redirect === 'manual') return new Response('', { status: 200 });
      return realFetch(input, init);
    }
    const method = (init.method || 'GET').toUpperCase();
    let body; try { body = init.body ? JSON.parse(init.body) : undefined; } catch { body = undefined; }
    await new Promise((r) => setTimeout(r, rnd(60, 180)));
    const r = route(method, url, body);
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { 'Content-Type': 'application/json' } });
  };

  const RealES = window.EventSource;
  class FakeES {
    constructor(url) {
      this.url = url; this.readyState = 0; this.listeners = { clear: [] };
      const m = String(url).match(/\/api\/services\/([a-z0-9-]+)\/logs\/stream/);
      this.id = m && m[1];
      setTimeout(() => {
        this.readyState = 1;
        this.onopen && this.onopen({});
        const backlog = (logs[this.id] || []).join('\n');
        if (backlog) this.onmessage && this.onmessage({ data: JSON.stringify(backlog + '\n') });
        this.fn = (text) => {
          if (text === null) { this.listeners.clear.forEach((f) => f({})); return; }
          this.onmessage && this.onmessage({ data: JSON.stringify(text) });
        };
        (subs[this.id] = subs[this.id] || []).push(this.fn);
      }, 120);
    }
    addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); }
    removeEventListener() {}
    close() { this.readyState = 2; if (this.id && subs[this.id]) subs[this.id] = subs[this.id].filter((f) => f !== this.fn); }
  }
  window.EventSource = function (url, opts) {
    return /\/logs\/stream/.test(String(url)) ? new FakeES(url) : new RealES(url, opts);
  };

  // sin service worker ni app instalable en la demo
  if (navigator.serviceWorker) { try { navigator.serviceWorker.register = () => Promise.resolve(); } catch { /* solo lectura */ } }

  // aviso de demo
  window.addEventListener('DOMContentLoaded', () => {
    const b = document.createElement('div');
    b.className = 'nh-demo';
    b.innerHTML = '<span class="nh-demo-dot" aria-hidden="true"></span><span>Demo · datos simulados</span><a href="https://github.com/EsquirolDev/novahub" target="_blank" rel="noopener">Código ↗</a>';
    document.body.appendChild(b);
  });
})();

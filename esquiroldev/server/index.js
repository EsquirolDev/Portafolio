// Servicio de contacto del portafolio.
// POST /api/contact con JSON { nombre, email, empresa?, mensaje, web? } → envía un correo a MAIL_TO.
// "web" es un campo trampa (honeypot): las personas no lo ven; si llega relleno, es un bot.
import { createServer } from 'node:http';
import nodemailer from 'nodemailer';

const env = process.env;
const PORT = Number(env.PORT || 3001);
const DRY_RUN = env.DRY_RUN === '1';
const TRUST_PROXY = env.TRUST_PROXY === '1';
const ALLOWED = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
const MAX_BODY = 16 * 1024; // 16 KB: de sobra para un mensaje de texto
// Remitente del correo: MAIL_FROM si está (p. ej. contacto@novaasist.dev con Resend), si no la cuenta SMTP (Gmail)
const FROM = {
  name: env.MAIL_FROM_NAME || 'Portafolio · EsquirolDev',
  address: env.MAIL_FROM || env.SMTP_USER || 'dry-run@localhost',
};

if (!DRY_RUN) {
  for (const k of ['SMTP_USER', 'SMTP_PASS', 'MAIL_TO']) {
    if (!env[k]) { console.error(`Falta ${k} en el .env (mira .env.example).`); process.exit(1); }
  }
}

const transport = DRY_RUN
  ? nodemailer.createTransport({ jsonTransport: true })
  : nodemailer.createTransport({
      host: env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(env.SMTP_PORT || 465),
      secure: Number(env.SMTP_PORT || 465) === 465,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    });

// --- límite de envíos por IP: 5 cada 10 minutos ---
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (list.length >= MAX_PER_WINDOW) { hits.set(ip, list); return true; }
  list.push(now);
  hits.set(ip, list);
  return false;
}
setInterval(() => {
  const now = Date.now();
  for (const [ip, list] of hits) if (list.every((t) => now - t >= WINDOW_MS)) hits.delete(ip);
}, WINDOW_MS).unref();

// --- validación (las mismas reglas que el formulario, más límites de longitud) ---
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const oneLine = (s) => String(s ?? '').replace(/[\r\n\t]+/g, ' ').trim();
function validate(body) {
  const data = {
    nombre: oneLine(body.nombre),
    email: oneLine(body.email),
    empresa: oneLine(body.empresa),
    mensaje: String(body.mensaje ?? '').trim(),
  };
  const errors = {};
  if (!data.nombre) errors.nombre = 'required';
  else if (data.nombre.length > 100) errors.nombre = 'tooLong';
  if (!data.email) errors.email = 'required';
  else if (data.email.length > 200 || !EMAIL_RE.test(data.email)) errors.email = 'format';
  if (data.empresa.length > 150) errors.empresa = 'tooLong';
  if (!data.mensaje) errors.mensaje = 'required';
  else if (data.mensaje.length < 10) errors.mensaje = 'tooShort';
  else if (data.mensaje.length > 5000) errors.mensaje = 'tooLong';
  return { data, errors };
}

// --- utilidades HTTP ---
function cors(req, res) {
  const origin = req.headers.origin;
  if (origin && ALLOWED.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
  }
  return !origin || ALLOWED.length === 0 || ALLOWED.includes(origin);
}
function send(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(payload));
}
function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) { reject(Object.assign(new Error('too large'), { status: 413 })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); }
      catch { reject(Object.assign(new Error('bad json'), { status: 400 })); }
    });
    req.on('error', reject);
  });
}
function clientIp(req) {
  if (TRUST_PROXY) {
    const fwd = req.headers['x-forwarded-for'];
    if (fwd) return String(fwd).split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

// --- rutas ---
async function handleContact(req, res) {
  if (!(req.headers['content-type'] || '').includes('application/json')) return send(res, 415, { ok: false, error: 'json' });

  let body;
  try { body = await readJson(req); }
  catch (e) { return send(res, e.status || 400, { ok: false, error: 'body' }); }

  // bot: respondemos como si hubiera ido bien y no enviamos nada
  if (oneLine(body.web)) return send(res, 200, { ok: true });

  const ip = clientIp(req);
  if (limited(ip)) return send(res, 429, { ok: false, error: 'rate' });

  const { data, errors } = validate(body);
  if (Object.keys(errors).length) return send(res, 422, { ok: false, error: 'invalid', fields: errors });

  const who = data.empresa ? `${data.nombre} (${data.empresa})` : data.nombre;
  const text = [
    data.mensaje,
    '',
    '—',
    `Nombre: ${data.nombre}`,
    `Email: ${data.email}`,
    ...(data.empresa ? [`Empresa: ${data.empresa}`] : []),
    '',
    'Enviado desde el formulario de portafolio.novaasist.dev. Responde a este correo para contestar directamente.',
  ].join('\n');

  try {
    const info = await transport.sendMail({
      from: FROM,
      to: env.MAIL_TO || 'dry-run@localhost',
      replyTo: { name: data.nombre, address: data.email },
      subject: `Contacto desde el portafolio: ${who}`,
      text,
    });
    if (DRY_RUN) console.log('[dry-run] correo:', JSON.parse(info.message));
    console.log(`[contact] enviado · ${new Date().toISOString()} · ${ip}`);
    return send(res, 200, { ok: true });
  } catch (e) {
    console.error('[contact] fallo al enviar:', e.message);
    return send(res, 502, { ok: false, error: 'mail' });
  }
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const allowed = cors(req, res);

  if (url.pathname === '/api/health' && req.method === 'GET') return send(res, 200, { ok: true });

  if (url.pathname === '/api/contact') {
    if (!allowed) return send(res, 403, { ok: false, error: 'origin' });
    if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
    if (req.method === 'POST') return handleContact(req, res);
    res.setHeader('Allow', 'POST, OPTIONS');
    return send(res, 405, { ok: false, error: 'method' });
  }

  send(res, 404, { ok: false, error: 'not found' });
});

server.listen(PORT, () => {
  console.log(`Servicio de contacto en http://localhost:${PORT}${DRY_RUN ? ' (DRY_RUN: no envía correos)' : ''}`);
});

// al parar el contenedor (SIGTERM) o con Ctrl+C: deja de aceptar peticiones y sale
for (const sig of ['SIGTERM', 'SIGINT']) {
  process.on(sig, () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 3000).unref();
  });
}

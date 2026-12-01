// Panel de propuestas: lo mejor del NovaFolio antiguo (web/) aplicado sobre EsquirolDev,
// solo dentro del iframe de vista previa. index.html no se toca.
// El marcado nuevo se inyecta una vez y queda oculto; capas.css lo muestra según <html data-pp="…">.

const ANTIGUO = 'http://localhost:8080/';

const AHORA = {
  semana: 'semana del 30 nov',
  items: [
    { estado: 'en curso', titulo: 'Portafolio con el sistema de diseño Nova', area: 'web' },
    { estado: 'en curso', titulo: 'Vault de Nova en Obsidian con copia nocturna a GitHub', area: 'nova' },
    { estado: 'en curso', titulo: 'Buscar empresa para la FP Dual', area: 'estudios' },
    { estado: 'hecho', titulo: 'Sistema de diseño Nova, primera versión', area: 'diseño' },
  ],
};


const PROPUESTAS = [
  { id: 'ahora', n: 6, title: 'La sección “Ahora”',
    antes: 'En qué estaba esa semana, con contadores grandes y la tabla de ahora.md.',
    desc: 'Una sección nueva después del servidor. Los datos son los de ejemplo de now.json: luego saldrían de tu vault.',
    target: '#pp-ahora' },
  { id: 'estado', n: 7, title: 'La línea de estado',
    antes: 'La barra de arriba: la hora en directo y “NovaHub en línea”.',
    desc: 'Una línea en mono bajo los botones del hero: la hora de Mallorca y NovaHub en marcha, con el punto que late.',
    target: '.hero' },
  { id: 'terminal', n: 8, title: 'La terminal, como huevo de pascua',
    antes: 'La terminal con whoami, stack, historial, cv… y el chiste de sudo.',
    desc: 'Un botón “›_ terminal” en el pie abre una terminal pequeña con los mismos comandos. No estorba a quien no la busca.',
    target: '.footer__legal' },
];

const KEY = 'esquirol-propuestas-antiguo-2';
const active = new Set(JSON.parse(localStorage.getItem(KEY) || '[]'));
const iframe = document.getElementById('preview');
const list = document.getElementById('list');
const state = document.getElementById('state');
let vista = 'nuevo';

const doc = () => { try { return iframe.contentDocument; } catch { return null; } };
const ready = () => { const d = doc(); return d && d.readyState !== 'loading' && d.querySelector('main'); };
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function addLink(d, href, key) {
  if (d.querySelector(`link[data-pp="${key}"]`)) return;
  const l = d.createElement('link');
  l.rel = 'stylesheet'; l.href = href; l.dataset.pp = key;
  d.head.append(l);
}

// Inserta todo el marcado de las propuestas una sola vez; queda oculto hasta que su capa se activa.
function inject(d) {
  if (d.documentElement.dataset.ppReady) return;
  d.documentElement.dataset.ppReady = '1';
  addLink(d, '/propuestas/capas.css', 'capas');
  
  // 6 · la sección Ahora, después del servidor
  const servidor = d.querySelector('#servidor');
  if (servidor) {
    const enCurso = AHORA.items.filter((i) => i.estado === 'en curso').length;
    servidor.insertAdjacentHTML('afterend', `
    <section class="section pp-ahora" id="pp-ahora" aria-labelledby="pp-ahora-h">
      <div class="wrap">
        <div class="pp-ahora__head">
          <div class="section-head"><p class="t-label" style="font-family:var(--font-mono);color:var(--muted)">Ahora · ${AHORA.semana}</p><h2 id="pp-ahora-h">En qué estoy esta semana</h2></div>
          <div class="pp-stats"><div class="pp-stat"><b style="color:var(--warm)">${enCurso}</b><span>en curso</span></div><div class="pp-stat"><b style="color:var(--pp-signal)">${AHORA.items.length - enCurso}</b><span>hechas</span></div></div>
        </div>
        <div class="pp-proc" role="table" aria-label="Tareas de esta semana">
          <div class="pp-proc__bar"><span>~/nova/ahora.md</span><span>sale de mi vault de Obsidian</span></div>
          ${AHORA.items.map((it, i) => `<div class="pp-proc__row" role="row"><span role="cell">${String(i + 1).padStart(2, '0')}</span><span role="cell">${esc(it.titulo)}</span><span role="cell" class="pp-area">${esc(it.area)}</span><span role="cell" class="pp-state"><span>${it.estado}</span><span class="pp-track"><span class="pp-fill${it.estado === 'hecho' ? '' : ' is-run'}"></span></span></span></div>`).join('')}
        </div>
      </div>
    </section>`);
  }

  // 7 · la línea de estado con la hora de Mallorca
  const btns = d.querySelector('.hero .btn-row');
  if (btns) {
    btns.insertAdjacentHTML('afterend', '<p class="pp-estado"><span><i aria-hidden="true"></i>NovaHub en marcha</span><span>·</span><span>Mallorca <time class="pp-reloj">--:--</time></span></p>');
    const reloj = d.querySelector('.pp-reloj');
    const tick = () => { reloj.textContent = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' }); };
    tick(); setInterval(tick, 15000);
  }

  // 8 · la terminal
  montarTerminal(d);
}

function montarTerminal(d) {
  const legal = d.querySelector('.footer__legal');
  if (!legal) return;
  legal.insertAdjacentHTML('beforeend', '<button class="pp-termbtn" type="button" aria-haspopup="dialog"><em>›_</em>terminal</button>');
  d.body.insertAdjacentHTML('beforeend', `
    <div class="pp-term" role="dialog" aria-label="Terminal" hidden>
      <div class="pp-term__top"><span><b>sergi@esquirol</b>:~</span><button type="button" aria-label="Cerrar terminal">×</button></div>
      <div class="pp-term__out" aria-live="polite"></div>
      <div class="pp-term__in"><label for="pp-term-in">›</label><input id="pp-term-in" type="text" autocomplete="off" spellcheck="false" aria-label="Escribe un comando"></div>
      <div class="pp-term__chips">${['help', 'whoami', 'stack', 'historial', 'idiomas', 'cv', 'contacto'].map((c) => `<button type="button" data-cmd="${c}">${c}</button>`).join('')}</div>
    </div>`);
  const term = d.querySelector('.pp-term'), out = term.querySelector('.pp-term__out'), input = term.querySelector('input');
  const L = (t, k = 'o') => `<p class="${k}">${esc(t)}</p>`;
  const C = {
    help: [L('comandos:', 'h'), L('  whoami      quién soy'), L('  stack       con qué trabajo'), L('  historial   mi changelog'), L('  idiomas     cómo hablo'), L('  cv          descargar el CV'), L('  contacto    cómo encontrarme'), L('  clear       limpiar la pantalla')],
    whoami: [L('sergi coll pastor · mallorca', 'h'), L('estudiante de 1.º de DAW en Sant Josep Obrer'), L('web + sistemas: me gusta montar el producto entero, del diseño al servidor'), L('estado: buscando empresa para la FP Dual', 'ok')],
    stack: [L('web       html · css · javascript · react · vite'), L('backend   php · codeigniter 4'), L('scripts   python para automatizar'), L('sistemas  linux · podman · cloudflare tunnel'), L('ia        modelos locales')],
    historial: [L('v2.1  DAW en Sant Josep Obrer', 'h'), L('v2.0  Erasmus+ en RentIT, Budapest'), L('v1.2  check-in en el Puerto de Palma'), L('v1.1  FCT en la Conselleria de Salut'), L('v1.0  SMX en Es Liceu')],
    idiomas: [L('catalán      nativo'), L('castellano   nativo'), L('inglés       B2'), L('francés      básico')],
    cv: [L('CV en PDF → cv-sergi-coll.pdf', 'ok')],
    contacto: [L('github   github.com/EsquirolDev'), L('o el formulario de aquí al lado ↖', 'ok')],
  };
  C.ayuda = C.help;
  const print = (html) => { out.insertAdjacentHTML('beforeend', html); out.scrollTop = out.scrollHeight; };
  const run = (raw) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    if (cmd === 'clear') { out.innerHTML = ''; return; }
    print(L('› ' + cmd, 'in'));
    print((C[cmd] || (cmd.startsWith('sudo') ? [L('buen intento. aquí el root soy yo.', 'w')] : [L(`comando no encontrado: ${cmd}. Prueba con help`, 'err')])).join(''));
    if (cmd === 'cv') setTimeout(() => d.defaultView.open('/cv-sergi-coll.pdf', '_blank'), 400);
  };
  const abrir = () => {
    term.hidden = false;
    if (!out.childElementCount) print(L('esquirol os · terminal', 'h') + L('escribe help o toca un comando de abajo.'));
    input.focus();
  };
  const cerrar = () => { term.hidden = true; d.querySelector('.pp-termbtn').focus(); };
  d.querySelector('.pp-termbtn').addEventListener('click', abrir);
  term.querySelector('.pp-term__top button').addEventListener('click', cerrar);
  term.querySelector('.pp-term__chips').addEventListener('click', (e) => { const b = e.target.closest('[data-cmd]'); if (b) { run(b.dataset.cmd); input.focus(); } });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { run(input.value); input.value = ''; } });
  term.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });
}

function sync() {
  if (vista !== 'nuevo') { render(); return; }
  const d = doc();
  if (!ready()) return;
  inject(d);
  d.documentElement.dataset.pp = [...active].join(' ');
  if (!active.has('terminal')) { const t = d.querySelector('.pp-term'); if (t) t.hidden = true; }
  localStorage.setItem(KEY, JSON.stringify([...active]));
  render();
}

function render() {
  for (const li of list.children) {
    const on = active.has(li.dataset.id);
    li.classList.toggle('is-on', on);
    li.querySelector('input').checked = on;
    li.querySelector('input').disabled = vista !== 'nuevo';
  }
  state.innerHTML = vista !== 'nuevo'
    ? '<strong>NovaFolio antiguo</strong>, tal como estaba'
    : active.size
      ? `<strong>${active.size} de ${PROPUESTAS.length}</strong> propuestas activas`
      : '<strong>EsquirolDev</strong>, sin propuestas';
}

for (const p of PROPUESTAS) {
  const li = document.createElement('li');
  li.className = 'prop'; li.dataset.id = p.id;
  const inputId = `pp-${p.id}`;
  li.innerHTML = `
    <label class="prop__title" for="${inputId}"><span class="prop__n">${p.n}</span>${p.title}</label>
    <span class="switch"><input type="checkbox" role="switch" id="${inputId}"><span></span></span>
    <p class="prop__from"><span>Del antiguo</span>${p.antes}</p>
    <p class="prop__desc">${p.desc}</p>
    <button class="prop__go" type="button">Ir a esta parte</button>`;
  li.querySelector('input').addEventListener('change', (e) => {
    e.target.checked ? active.add(p.id) : active.delete(p.id);
    sync();
  });
  li.querySelector('.prop__go').addEventListener('click', () => {
    if (vista !== 'nuevo') return;
    if (!active.has(p.id)) { active.add(p.id); sync(); }
    doc()?.querySelector(p.target)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  list.append(li);
}

document.querySelectorAll('[data-bulk]').forEach((b) => b.addEventListener('click', () => {
  if (b.dataset.bulk === 'all') PROPUESTAS.forEach((p) => active.add(p.id));
  else active.clear();
  sync();
}));

document.querySelectorAll('[data-size]').forEach((b) => b.addEventListener('click', () => {
  document.querySelectorAll('[data-size]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  document.getElementById('view').classList.toggle('is-mobile', b.dataset.size === 'mobile');
}));

document.querySelectorAll('[data-vista]').forEach((b) => b.addEventListener('click', () => {
  if (vista === b.dataset.vista) return;
  vista = b.dataset.vista;
  document.querySelectorAll('[data-vista]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  iframe.src = vista === 'nuevo' ? '/' : ANTIGUO;
  iframe.title = vista === 'nuevo' ? 'Vista previa de EsquirolDev' : 'NovaFolio antiguo';
  document.getElementById('aviso-antiguo').hidden = vista === 'nuevo';
  render();
}));

// Cada recarga del iframe empieza de cero: se vuelve a inyectar y se aplican las activas.
iframe.addEventListener('load', sync);
render();
if (ready()) sync();

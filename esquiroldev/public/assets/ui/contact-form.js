// Contact form + "copy my email" button.
// data-endpoint on the form: a URL that accepts a JSON POST and answers JSON (the service in /server).
// While it is empty, the form opens the visitor's mail app with the message filled in.

// los textos salen de /i18n.js (castellano, inglés o catalán); sin él, en castellano
const T = (key, fallback, vars) => {
  let s = window.I18N ? window.I18N.t(key, vars) : fallback;
  if (!window.I18N && vars) for (const k in vars) s = s.split(`{${k}}`).join(vars[k]);
  return s;
};
const MESSAGES = {
  nombre: { valueMissing: T('errName', 'Escribe tu nombre para saber a quién contesto.') },
  email: {
    valueMissing: T('errEmailMissing', 'Necesito un email para responderte.'),
    typeMismatch: T('errEmailFormat', 'Ese email parece incompleto. Escríbelo como nombre@empresa.com.'),
  },
  mensaje: {
    valueMissing: T('errMsgMissing', 'Cuéntame en un par de frases qué buscáis.'),
    tooShort: T('errMsgShort', 'Un poco más de detalle, por favor: al menos 10 caracteres.'),
  },
};

function errorFor(field) {
  const v = field.validity, m = MESSAGES[field.name] || {};
  if (v.valueMissing) return m.valueMissing || T('errRequired', 'Este campo es obligatorio.');
  if (v.typeMismatch) return m.typeMismatch || T('errFormat', 'Revisa el formato.');
  if (v.tooShort) return m.tooShort || T('errShort', 'Es demasiado corto.');
  return '';
}

function check(field) {
  // trimmed checks: spaces alone are empty, and minlength counts what is really written
  const value = field.value.trim();
  const min = Number(field.getAttribute('minlength') || 0);
  const m = MESSAGES[field.name] || {};
  let msg = '';
  if (field.required && !value) msg = m.valueMissing || T('errRequired', 'Este campo es obligatorio.');
  else if (min && value.length < min) msg = m.tooShort || T('errShort', 'Es demasiado corto.');
  else msg = errorFor(field);
  const help = document.getElementById(field.getAttribute('aria-describedby'));
  const ok = !msg;
  if (ok) field.removeAttribute('aria-invalid'); else field.setAttribute('aria-invalid', 'true');
  if (help) help.textContent = msg || '';
  return ok;
}

document.querySelectorAll('form.cform').forEach((form) => {
  const fields = [...form.querySelectorAll('input[required], textarea[required]')];
  const status = form.querySelector('.cform__status');
  const submit = form.querySelector('.cform__submit');
  const label = submit.querySelector('.cform__submit-label');
  const idle = label.textContent;

  const say = (text, kind) => {
    status.textContent = text;
    status.classList.toggle('is-error', kind === 'error');
    status.classList.toggle('is-ok', kind === 'ok');
  };

  // validate on blur once touched, then on every input
  fields.forEach((f) => {
    f.addEventListener('blur', () => { if (f.value || f.dataset.touched) { f.dataset.touched = '1'; check(f); } });
    f.addEventListener('input', () => { if (f.dataset.touched) check(f); say('', null); });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    fields.forEach((f) => { f.dataset.touched = '1'; });
    const bad = fields.filter((f) => !check(f));
    if (bad.length) { say(T('checkFields', 'Revisa los campos marcados.'), 'error'); bad[0].focus(); return; }

    const data = new FormData(form);
    const endpoint = form.dataset.endpoint;

    if (!endpoint) {
      const subject = T('mailSubject', 'Contacto desde el portafolio: {name}', { name: `${data.get('nombre')}${data.get('empresa') ? ` (${data.get('empresa')})` : ''}` });
      const body = `${data.get('mensaje')}\n\n${data.get('nombre')}\n${data.get('email')}${data.get('empresa') ? `\n${data.get('empresa')}` : ''}`;
      window.location.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      say(T('mailOpened', 'Se ha abierto tu programa de correo con el mensaje listo. Si no se abre, escríbeme a {to}.', { to: form.dataset.to }), null);
      return;
    }

    submit.disabled = true;
    submit.setAttribute('aria-busy', 'true');
    label.textContent = T('sending', 'Enviando…');
    say('', null);
    try {
      const r = await fetch(endpoint, {
        method: 'POST',
        body: JSON.stringify(Object.fromEntries(data)),
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      });
      if (r.status === 429) {
        say(T('sendRate', 'Has enviado varios mensajes seguidos. Espera unos minutos o escríbeme a {to}.', { to: form.dataset.to }), 'error');
        return;
      }
      if (!r.ok) throw new Error(String(r.status));
      form.reset();
      fields.forEach((f) => { delete f.dataset.touched; f.removeAttribute('aria-invalid'); });
      say(T('sent', 'Mensaje enviado. Te contestaré a {email}.', { email: data.get('email') }), 'ok');
    } catch {
      say(T('sendFailed', 'No se ha podido enviar. Prueba otra vez en un minuto o escríbeme a {to}.', { to: form.dataset.to }), 'error');
    } finally {
      submit.disabled = false;
      submit.removeAttribute('aria-busy');
      label.textContent = idle;
    }
  });
});

// "Copiar mi email"
document.querySelectorAll('[data-copy]').forEach((btn) => {
  const label = btn.querySelector('.cbtn__label');
  const idle = label.textContent;
  const note = btn.closest('.contact__intro')?.querySelector('.contact__note');
  let t;
  btn.addEventListener('click', async () => {
    const value = btn.dataset.copy;
    clearTimeout(t);
    btn.classList.remove('is-error', 'is-done');
    try {
      await navigator.clipboard.writeText(value);
      btn.classList.add('is-done');
      label.textContent = T('emailCopied', 'Email copiado');
      if (note) note.textContent = T('inClipboard', '{value} está en tu portapapeles.', { value });
    } catch {
      btn.classList.add('is-error');
      if (note) note.textContent = T('copyFailed', 'No he podido copiarlo. Mi email es {value}.', { value });
    }
    t = setTimeout(() => { btn.classList.remove('is-done', 'is-error'); label.textContent = idle; }, 2400);
  });
});

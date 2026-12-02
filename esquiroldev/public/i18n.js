/*
  Idiomas de EsquirolDev: castellano (el HTML), inglés y catalán.
  - El castellano está escrito en index.html; aquí solo van el inglés y el catalán.
  - [data-i18n="clave"]: cambia el contenido (innerHTML) del elemento.
  - [data-i18n-attr="atributo:clave;otro:clave"]: cambia atributos (alt, aria-label, content...).
  - window.I18N.t('clave', { var }) da los textos que escribe el JavaScript (formulario, copiar email).
  Corre como script clásico al final del body, antes de los módulos: los efectos que parten el texto en
  palabras (word-highlight) o leen el diagrama ya encuentran el idioma bueno. Cambiar de idioma recarga.
  El idioma sale de ?lang=, luego de lo último elegido y luego del navegador (si no es es/ca/en, inglés).
*/
(function () {
  var LANGS = ['es', 'en', 'ca'];

  var D = {
    /* head */
    title: { en: 'EsquirolDev: Sergi Coll, junior web developer in Mallorca', ca: 'EsquirolDev: Sergi Coll, desenvolupador web júnior a Mallorca' },
    metaDesc: { en: 'Portfolio of Sergi Coll Pastor, a web development (DAW) student at Sant Josep Obrer looking for a company for the FP Dual work placement: NovaHub, Dice Throw and a home server.', ca: 'Portafoli de Sergi Coll Pastor, alumne de DAW a Sant Josep Obrer que cerca empresa per a la FP Dual: NovaHub, Dice Throw i un servidor propi a casa.' },
    ogDesc: { en: 'Web development student looking for an FP Dual placement. Projects in JavaScript and Python.', ca: 'Alumne de DAW que cerca empresa per a la FP Dual. Projectes amb JavaScript i Python.' },

    /* navegación */
    skip: { en: 'Skip to content', ca: 'Salta al contingut' },
    navMain: { en: 'Main', ca: 'Principal' },
    projects: { en: 'Projects', ca: 'Projectes' },
    tools: { en: 'Tools', ca: 'Eines' },
    experience: { en: 'Experience', ca: 'Experiència' },
    contact: { en: 'Contact', ca: 'Contacte' },
    writeMe: { en: 'Get in touch', ca: 'Escriu-me' },
    menu: { en: 'Menu', ca: 'Menú' },
    langGroup: { en: 'Language', ca: 'Idioma' },
    quickActions: { en: 'Quick actions', ca: 'Accions ràpides' },

    /* hero */
    kicker: { en: 'Looking for an FP Dual placement', ca: 'Cerco empresa per a la FP Dual' },
    h1: { en: '<span class="w-heavy">Junior web developer</span> <span class="w-light">in Mallorca</span>', ca: '<span class="w-heavy">Desenvolupador web júnior</span> <span class="w-light">a Mallorca</span>' },
    lead: { en: 'I’m Sergi Coll, a first-year web development (DAW) student at Sant Josep Obrer. I build websites and run my own home server, with a control panel I made myself.', ca: 'Sóc en Sergi Coll i estudio 1r de DAW a Sant Josep Obrer. Faig webs i mantinc el meu propi servidor a casa, amb un panell de control fet per mi.' },
    seeGithub: { en: 'See my GitHub', ca: 'Mira el meu GitHub' },
    heroAlt: { en: 'NovaHub overview screen: server CPU, memory and disk usage, usage charts and disk temperatures', ca: 'Pantalla de resum de NovaHub: ús de CPU, memòria i disc del servidor, gràfiques d’ús i la temperatura dels discos' },
    inUse: { en: 'In use', ca: 'En ús' },
    runningHome: { en: 'Running at my place', ca: 'En marxa a ca meva' },
    heroCard: { en: 'NovaHub, my server panel', ca: 'NovaHub, el meu panell de servidor' },
    hand: { en: 'I built all of this myself', ca: 'tot això ho he muntat jo' },

    /* NovaHub */
    novahubH: { en: 'NovaHub, the panel for my server', ca: 'NovaHub, el panell del meu servidor' },
    novahubP: { en: 'From my phone I start, stop and watch the bots, websites, games and containers at home. It’s a single Python file, with no dependencies and no database.', ca: 'Engego, aturo i vigilo des del mòbil els bots, webs, jocs i contenidors de casa. És un sol fitxer de Python, sense dependències ni base de dades.' },
    tryDemo: { en: 'Try the demo', ca: 'Prova la demo' },
    openNovahubDemo: { en: 'Open the NovaHub demo', ca: 'Obre la demo de NovaHub' },
    novahubAlt: { en: 'The Discord bot service page in NovaHub, dark theme: running status, CPU, memory with its limit, usage charts and the console', ca: 'Fitxa del servei Bot de Discord a NovaHub, en tema fosc: estat en marxa, CPU, memòria amb el seu límit, gràfiques d’ús i la consola' },

    /* Dice Throw */
    diceH: { en: '<span class="pixel-name">Dice Throw</span>, a dice game for the browser', ca: '<span class="pixel-name">Dice Throw</span>, un joc de daus per al navegador' },
    diceLead: { en: 'You bet your points, roll three dice and the combination decides whether you win or lose. I made it for class with plain JavaScript, no framework, and Vite.', ca: 'Aposten els teus punts, tires tres daus i la combinació decideix si guanyes o perds. El vaig fer per a classe amb JavaScript sense framework i Vite.' },
    diceF1: { en: 'You start with 10 points; a triple 6 multiplies your points by 5', ca: 'Comences amb 10 punts; un triple 6 multiplica els teus punts per 5' },
    diceF2: { en: 'My own pixel art: the dice, the table and the Tiny5 font', ca: 'Pixel art propi: els daus, el tapet i la font Tiny5' },
    diceF3: { en: 'Published on GitHub Pages with GitHub Actions', ca: 'Publicat a GitHub Pages amb GitHub Actions' },
    playDice: { en: 'Play Dice Throw', ca: 'Juga a Dice Throw' },
    openDice: { en: 'Open Dice Throw', ca: 'Obre Dice Throw' },
    diceAlt: { en: 'A game of Dice Throw: 10 points, three pixel-art dice on a green table and the bet field', ca: 'Partida de Dice Throw: 10 punts, tres daus de pixel art sobre un tapet verd i el camp d’aposta' },

    /* repositorios */
    reposH: { en: 'More code on my GitHub', ca: 'Més codi al meu GitHub' },
    reposP: { en: 'Class exercises and small projects, all public. The date is the last push, read from GitHub when you open the page.', ca: 'Exercicis de classe i projectes petits, tots públics. La data és la de l’últim push i es llegeix de GitHub quan obres la pàgina.' },
    allRepos: { en: 'See all my repositories', ca: 'Mira tots els meus repositoris' },

    /* servidor */
    myServer: { en: 'My server', ca: 'El meu servidor' },
    serverText: { en: 'At home I have a server running <strong>a local LLM</strong>. Services run in rootless Podman, websites reach the internet through Cloudflare Tunnel without opening any ports, and my Obsidian notes are copied to GitHub every night.', ca: 'A casa tinc un servidor amb <strong>un LLM local</strong>. Els serveis corren a Podman sense root, les webs surten a internet per Cloudflare Tunnel sense obrir ports i les meves notes d’Obsidian es copien cada nit a GitHub.' },

    /* arquitectura */
    arqH: { en: 'Everything I manage from NovaHub', ca: 'Tot el que gestiono des de NovaHub' },
    arqP: { en: 'NovaHub talks to Podman and Docker Compose to start and watch each service. Cloudflare Tunnel puts the websites online, and a nightly job pushes my Obsidian notes to GitHub.', ca: 'NovaHub parla amb Podman i Docker Compose per engegar i vigilar cada servei. Cloudflare Tunnel treu les webs a internet, i una tasca nocturna puja les meves notes d’Obsidian a GitHub.' },
    diagram: {
      en: '{"layout":"hub","alt":"NovaHub in the centre, connected to Podman, Docker Compose, Cloudflare Tunnel, the Discord bot, the local LLM, Obsidian and GitHub.","center":{"label":"NovaHub","icon":"ui:server"},"spokes":[{"label":"Podman","icon":"podman"},{"label":"Docker Compose","icon":"docker"},{"label":"Cloudflare Tunnel","icon":"cloudflare"},{"label":"Discord bot","icon":"discord"},{"label":"Local LLM","icon":"ui:brain"},{"label":"Obsidian","icon":"obsidian"},{"label":"GitHub","icon":"github"}],"motion":{"cycle":3.2}}',
      ca: '{"layout":"hub","alt":"NovaHub al centre, connectat a Podman, Docker Compose, Cloudflare Tunnel, el bot de Discord, el LLM local, Obsidian i GitHub.","center":{"label":"NovaHub","icon":"ui:server"},"spokes":[{"label":"Podman","icon":"podman"},{"label":"Docker Compose","icon":"docker"},{"label":"Cloudflare Tunnel","icon":"cloudflare"},{"label":"Bot de Discord","icon":"discord"},{"label":"LLM local","icon":"ui:brain"},{"label":"Obsidian","icon":"obsidian"},{"label":"GitHub","icon":"github"}],"motion":{"cycle":3.2}}'
    },

    /* herramientas */
    toolsH: { en: 'The tools I use', ca: 'Les eines que faig servir' },
    toolsP: { en: 'Each one with the project or place where I’ve actually used it.', ca: 'Cada una amb el projecte o el lloc on l’he feta servir de veritat.' },
    tAllWebs: { en: 'All my websites', ca: 'Totes les meves webs' },
    tRentit: { en: 'Websites at RentIT', ca: 'Webs a RentIT' },
    tPython: { en: 'NovaHub, automation', ca: 'NovaHub, automatitzar' },
    tLinux: { en: 'My home server', ca: 'El servidor de casa' },
    tDocker: { en: 'Services in NovaHub', ca: 'Serveis a NovaHub' },
    tCloudflare: { en: 'Publishing without opening ports', ca: 'Publicar sense obrir ports' },
    tGit: { en: 'All my projects', ca: 'Tots els meus projectes' },
    tGithub: { en: 'My code', ca: 'El meu codi' },
    tClaude: { en: 'Coding with AI', ca: 'Programar amb IA' },
    tObsidian: { en: 'My notes and documentation', ca: 'Les meves notes i documentació' },

    /* Nova */
    novaH: { en: 'Nova, the design system behind my projects', ca: 'Nova, el sistema de disseny dels meus projectes' },
    novaLead: { en: 'NovaHub, NovaTasks and this website share the same tokens: colours, type, spacing and states. I change one value and they all change.', ca: 'NovaHub, NovaTasks i aquesta web comparteixen els mateixos tokens: colors, lletres, espais i estats. Canvio un valor i canvien totes.' },
    novaF1: { en: 'Two themes, light and dark, with the same token names', ca: 'Dos temes, clar i fosc, amb els mateixos noms de token' },
    novaF2: { en: 'All text meets 4.5:1 contrast in both themes', ca: 'Tots els textos compleixen un contrast de 4.5:1 en els dos temes' },
    novaF3: { en: 'A single orange: the primary button, the active state and focus', ca: 'Un sol taronja: el botó principal, l’estat actiu i el focus' },
    nvThemeGroup: { en: 'Example theme', ca: 'Tema de l’exemple' },
    nvLight: { en: 'Light', ca: 'Clar' },
    nvDark: { en: 'Dark', ca: 'Fosc' },
    nvColors: { en: 'Nova colours', ca: 'Colors de Nova' },
    nvDisplay: { en: 'Vault synced', ca: 'Vault sincronitzat' },
    nvBody: { en: 'Instrument Sans for reading and for the interface.', ca: 'Instrument Sans per llegir i per a la interfície.' },
    nvOpen: { en: 'Open NovaHub', ca: 'Obre NovaHub' },
    nvSave: { en: 'Save changes', ca: 'Desa els canvis' },
    nvOnline: { en: 'online', ca: 'en línia' },
    nvDown: { en: 'down', ca: 'caigut' },

    /* experiencia */
    expH: { en: 'Education and experience', ca: 'Formació i experiència' },
    expP: { en: 'Native Catalan and Spanish, English B2 and basic French.', ca: 'Català i castellà nadius, anglès B2 i francès bàsic.' },
    versionHistory: { en: 'Version history', ca: 'Historial de versions' },
    v21When: { en: '2026 → now', ca: '2026 → avui' },
    v21H: { en: 'DAW at Sant Josep Obrer', ca: 'DAW a Sant Josep Obrer' },
    v21L: { en: '<li><span class="add">+</span> React and Vite: NovaTasks</li><li><span class="add">+</span> my own design system: Nova</li><li><span class="add">+</span> home server with a local LLM</li><li><span class="wip">~</span> looking for an FP Dual placement</li>', ca: '<li><span class="add">+</span> React i Vite: NovaTasks</li><li><span class="add">+</span> sistema de disseny propi: Nova</li><li><span class="add">+</span> servidor a casa amb un LLM local</li><li><span class="wip">~</span> cercant empresa per a la FP Dual</li>' },
    v20When: { en: 'Mar–Jun 2026', ca: 'març–juny 2026' },
    v20H: { en: 'Erasmus+ at RentIT, Budapest', ca: 'Erasmus+ a RentIT, Budapest' },
    v20L: { en: '<li><span class="add">+</span> websites with CodeIgniter 4 (PHP)</li><li><span class="add">+</span> three months working in English</li>', ca: '<li><span class="add">+</span> webs amb CodeIgniter 4 (PHP)</li><li><span class="add">+</span> tres mesos treballant en anglès</li>' },
    v12When: { en: 'one summer', ca: 'un estiu' },
    v12H: { en: 'Check-in at the Port of Palma', ca: 'Check-in al Port de Palma' },
    v12L: { en: '<li><span class="add">+</span> customer service, mostly in English, with Azafatas Apunto</li>', ca: '<li><span class="add">+</span> atenció al públic, sobretot en anglès, amb Azafatas Apunto</li>' },
    v11When: { en: 'Work placement · 100 h', ca: 'FCT · 100 h' },
    v11L: { en: '<li><span class="add">+</span> internship in the IT department</li>', ca: '<li><span class="add">+</span> pràctiques al departament d’informàtica</li>' },
    v10When: { en: 'intermediate VET', ca: 'grau mitjà' },
    v10H: { en: 'SMX at Es Liceu', ca: 'SMX a Es Liceu' },
    v10L: { en: '<li><span class="add">+</span> systems, networks and hardware</li><li><span class="add">+</span> the foundation of everything I run at home</li>', ca: '<li><span class="add">+</span> sistemes, xarxes i maquinari</li><li><span class="add">+</span> la base de tot el que munto a casa</li>' },

    /* contacto */
    closeP: { en: 'Tell me what you do and what you’re looking for. I’ll reply by email.', ca: 'Explica’m què feu i què cerqueu. Et contestaré per correu.' },
    otherContact: { en: 'Other ways to get in touch', ca: 'Altres maneres de contactar' },
    codeOnGithub: { en: 'My code on GitHub', ca: 'El meu codi a GitHub' },
    downloadCv: { en: 'Download my CV', ca: 'Descarrega el meu CV' },
    copyEmail: { en: 'Copy my email', ca: 'Copia el meu correu' },
    fichaLabel: { en: 'What you need to know', ca: 'El que has de saber' },
    fStudies: { en: 'studies', ca: 'estudis' },
    fStudiesV: { en: '1st year of DAW, Sant Josep Obrer', ca: '1r de DAW, Sant Josep Obrer' },
    fSeek: { en: 'looking for', ca: 'cerco' },
    fSeekV: { en: 'an FP Dual placement', ca: 'empresa per a la FP Dual' },
    fArea: { en: 'area', ca: 'zona' },
    fInterest: { en: 'interested in', ca: 'm’interessa' },
    fInterestV: { en: 'front-end, back-end and systems', ca: 'front-end, back-end i sistemes' },
    fLangs: { en: 'languages', ca: 'idiomes' },
    fLangsV: { en: 'Catalan, Spanish, English B2', ca: 'català, castellà, anglès B2' },
    lName: { en: 'Name <span class="cform__req">required</span>', ca: 'Nom <span class="cform__req">obligatori</span>' },
    lEmail: { en: 'Email <span class="cform__req">required</span>', ca: 'Correu <span class="cform__req">obligatori</span>' },
    phEmail: { en: 'name@company.com', ca: 'nom@empresa.com' },
    lCompany: { en: 'Company', ca: 'Empresa' },
    lMsg: { en: 'Message <span class="cform__req">required</span>', ca: 'Missatge <span class="cform__req">obligatori</span>' },
    send: { en: 'Send message', ca: 'Envia el missatge' },

    /* pie */
    footLede: { en: 'Websites and servers by Sergi Coll Pastor.', ca: 'Webs i servidors de Sergi Coll Pastor.' },
    moreGithub: { en: 'More on GitHub', ca: 'Més a GitHub' },
    whatIUse: { en: 'What I use', ca: 'El que faig servir' },
    novaSystem: { en: 'Nova system', ca: 'Sistema Nova' },
    education: { en: 'Education', ca: 'Formació' },
    cvPdf: { en: 'CV as PDF', ca: 'CV en PDF' },
    form: { en: 'Form', ca: 'Formulari' },
    legal: { en: '&copy; 2026 EsquirolDev &nbsp; Product names and logos are trademarks of their owners.', ca: '&copy; 2026 EsquirolDev &nbsp; Els noms i logotips de productes són marques dels seus propietaris.' },

    /* textos que escribe el JavaScript (aquí también va el castellano) */
    errName: { es: 'Escribe tu nombre para saber a quién contesto.', en: 'Write your name so I know who I’m replying to.', ca: 'Escriu el teu nom perquè sàpiga a qui contesto.' },
    errEmailMissing: { es: 'Necesito un email para responderte.', en: 'I need an email address to reply to you.', ca: 'Necessito un correu per respondre’t.' },
    errEmailFormat: { es: 'Ese email parece incompleto. Escríbelo como nombre@empresa.com.', en: 'That email looks incomplete. Write it like name@company.com.', ca: 'Aquest correu sembla incomplet. Escriu-lo com nom@empresa.com.' },
    errMsgMissing: { es: 'Cuéntame en un par de frases qué buscáis.', en: 'Tell me in a couple of sentences what you’re looking for.', ca: 'Explica’m en un parell de frases què cerqueu.' },
    errMsgShort: { es: 'Un poco más de detalle, por favor: al menos 10 caracteres.', en: 'A little more detail, please: at least 10 characters.', ca: 'Una mica més de detall, si us plau: almenys 10 caràcters.' },
    errRequired: { es: 'Este campo es obligatorio.', en: 'This field is required.', ca: 'Aquest camp és obligatori.' },
    errFormat: { es: 'Revisa el formato.', en: 'Check the format.', ca: 'Revisa el format.' },
    errShort: { es: 'Es demasiado corto.', en: 'It’s too short.', ca: 'És massa curt.' },
    checkFields: { es: 'Revisa los campos marcados.', en: 'Check the highlighted fields.', ca: 'Revisa els camps marcats.' },
    mailSubject: { es: 'Contacto desde el portafolio: {name}', en: 'Contact from the portfolio: {name}', ca: 'Contacte des del portafoli: {name}' },
    mailOpened: { es: 'Se ha abierto tu programa de correo con el mensaje listo. Si no se abre, escríbeme a {to}.', en: 'Your email app has opened with the message ready. If it didn’t open, write to me at {to}.', ca: 'S’ha obert el teu programa de correu amb el missatge a punt. Si no s’obre, escriu-me a {to}.' },
    sending: { es: 'Enviando…', en: 'Sending…', ca: 'Enviant…' },
    sent: { es: 'Mensaje enviado. Te contestaré a {email}.', en: 'Message sent. I’ll reply to {email}.', ca: 'Missatge enviat. Et contestaré a {email}.' },
    sendFailed: { es: 'No se ha podido enviar. Prueba otra vez en un minuto o escríbeme a {to}.', en: 'It couldn’t be sent. Try again in a minute or write to me at {to}.', ca: 'No s’ha pogut enviar. Torna-ho a provar d’aquí a un minut o escriu-me a {to}.' },
    sendRate: { es: 'Has enviado varios mensajes seguidos. Espera unos minutos o escríbeme a {to}.', en: 'You’ve sent several messages in a row. Wait a few minutes or write to me at {to}.', ca: 'Has enviat diversos missatges seguits. Espera uns minuts o escriu-me a {to}.' },
    emailCopied: { es: 'Email copiado', en: 'Email copied', ca: 'Correu copiat' },
    inClipboard: { es: '{value} está en tu portapapeles.', en: '{value} is on your clipboard.', ca: '{value} és al teu porta-retalls.' },
    copyFailed: { es: 'No he podido copiarlo. Mi email es {value}.', en: 'I couldn’t copy it. My email is {value}.', ca: 'No l’he pogut copiar. El meu correu és {value}.' }
  };

  /* el idioma: ?lang=, lo último elegido, el navegador */
  var lang = null;
  try {
    var q = new URLSearchParams(location.search).get('lang');
    if (LANGS.indexOf(q) > -1) { lang = q; localStorage.setItem('lang', q); }
    else lang = localStorage.getItem('lang');
  } catch (e) { /* sin localStorage */ }
  if (LANGS.indexOf(lang) < 0) {
    var nav = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'es'])
      .map(function (l) { return String(l).slice(0, 2).toLowerCase(); });
    lang = nav.filter(function (l) { return LANGS.indexOf(l) > -1; })[0] || 'en';
  }

  function t(key, vars) {
    var e = D[key];
    var s = e ? (e[lang] != null ? e[lang] : e.es) : key;
    if (vars) for (var k in vars) s = s.split('{' + k + '}').join(vars[k]);
    return s;
  }
  window.I18N = { lang: lang, langs: LANGS, t: t };

  var root = document.documentElement;
  root.lang = lang;

  if (lang !== 'es') {
    document.title = t('title');
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var e = D[el.getAttribute('data-i18n')];
      if (e && e[lang] != null) el.innerHTML = e[lang];
    });
    document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var p = pair.split(':'), e = D[(p[1] || '').trim()];
        if (e && e[lang] != null) el.setAttribute(p[0].trim(), e[lang]);
      });
    });
  }

  /* el selector: enlaces ?lang=xx que conservan la sección (#hash) y marcan el idioma actual */
  document.querySelectorAll('.lang a[hreflang]').forEach(function (a) {
    var l = a.getAttribute('hreflang');
    if (l === lang) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    a.addEventListener('click', function (ev) {
      ev.preventDefault();
      try { localStorage.setItem('lang', l); } catch (e) { /* nada */ }
      var u = new URL(location.href);
      u.searchParams.set('lang', l);
      location.href = u.toString();
    });
  });
})();

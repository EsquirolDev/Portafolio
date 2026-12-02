# Portafolio · EsquirolDev

Portafolio personal de **Sergi Coll Pastor**, alumno de DAW en Sant Josep Obrer (Mallorca) que busca empresa para la FP Dual. Reúne mis proyectos —NovaHub, Dice Throw y un servidor propio en casa— en una web estática construida con [Vite](https://vite.dev/).

## Estructura

```
.
├── esquiroldev/          # La web del portafolio (proyecto Vite)
│   ├── index.html        # Página principal
│   ├── public/           # Recursos estáticos: kit de diseño, imágenes, demos, CV, i18n
│   ├── server/           # Servicio de contacto (Node): envía el formulario por email
│   ├── propuestas/       # Propuestas de diseño exploradas
│   ├── shots/            # Capturas de referencia
│   └── vite.config.js
└── diseno/
    └── sistema-nova/     # Sistema de diseño Nova (tokens y componentes)
```

## Puesta en marcha

Requisitos: [Node.js](https://nodejs.org/) 20 o superior.

```bash
cd esquiroldev
npm install
npm run dev       # servidor de desarrollo en http://localhost:5173
npm run build     # genera la versión de producción en dist/
npm run preview   # sirve la build localmente
```

## Sistema de diseño Nova

La interfaz usa **Nova**, el sistema de diseño del ecosistema Nova (NovaOS, NovaHub, NovaNotes…): rejilla de 4px, líneas de 1px, un único acento naranja y etiquetas en mono. Tokens y componentes en [`diseno/sistema-nova`](diseno/sistema-nova/README.md).

## Licencia

Distribuido bajo la licencia [MIT](LICENSE): puedes usar, copiar, modificar y distribuir el código libremente, manteniendo el aviso de copyright.

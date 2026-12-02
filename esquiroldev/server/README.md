# Servicio de contacto

Recibe el formulario de contacto del portafolio (`POST /api/contact`) y lo reenvía por email con Gmail. Node 20.6+ y una sola dependencia (`nodemailer`).

- Valida los campos con las mismas reglas que el formulario y limita la longitud.
- Campo trampa `web` contra bots: si llega relleno, responde "ok" y no envía nada.
- Máximo 5 envíos por IP cada 10 minutos (responde 429).
- El correo llega con *Responder a* = el email del visitante: le contestas directamente desde Gmail.

## Configuración

1. Activa la verificación en dos pasos en tu cuenta de Google y crea una **contraseña de aplicación** en <https://myaccount.google.com/apppasswords>.
2. Copia `.env.example` como `.env` y rellena `SMTP_USER`, `SMTP_PASS` (la contraseña de aplicación) y `MAIL_TO`.
3. Instala y arranca:

```bash
cd esquiroldev/server
npm install
npm start          # producción
npm run dev        # se reinicia al guardar
```

Para probar sin enviar correos, pon `DRY_RUN=1` en el `.env`: el correo sale por consola.

## En desarrollo

Con el servicio arrancado, `npm run dev` en `esquiroldev/` ya funciona: Vite manda `/api` a `localhost:3001`.

## En el servidor de casa

### Con Podman o Docker Compose (NovaHub)

```bash
cd esquiroldev/server
cp .env.example .env      # y rellénalo
podman compose up -d --build
```

El contenedor escucha solo en `127.0.0.1:3011` (cámbialo con `CONTACT_PORT` en el `.env`). Si la web también corre en un contenedor, pon los dos en la misma red y apunta el proxy a `http://contacto:3001`.

### Sin contenedor

Deja el servicio corriendo (por ejemplo con systemd o `pm2 start index.js --node-args="--env-file=.env"`) y haz que nginx le pase `/api/` en el mismo dominio que la web:

```nginx
location /api/ {
    proxy_pass http://127.0.0.1:3001;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    client_max_body_size 16k;
}
```

Con `TRUST_PROXY=1` el límite por IP usa la IP real que pasa nginx. No expongas el puerto 3001 directamente a internet.

### Ejemplo de unidad systemd

```ini
# /etc/systemd/system/esquiroldev-contact.service
[Unit]
Description=Servicio de contacto del portafolio
After=network.target

[Service]
WorkingDirectory=/ruta/a/esquiroldev/server
ExecStart=/usr/bin/node --env-file=.env index.js
Restart=on-failure
User=www-data

[Install]
WantedBy=multi-user.target
```

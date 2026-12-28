# 🦎 Black Sabandija

Director de turno web (zero-dependency, 100% offline/PWA) y chuleta imprimible para el juego de mesa **Black Sabandija**.

## Estructura

- `site/` — App web estática (`index.html`, `styles.css`, `app.js`, `audio.js`, `manifest.json`, `icon.svg`, pistas de audio en `music/` y `black-sabandija-cheatsheet.pdf`).
- `cheatsheet.html` — Plantilla HTML (4 tarjetas por hoja A4) para regenerar `site/black-sabandija-cheatsheet.pdf`.
- `Dockerfile` + `nginx.conf` — Imagen unprivileged (`nginxinc/nginx-unprivileged:1.27-alpine`, puerto `8080`).
- `.github/workflows/docker-build.yaml` — Construye y publica `ghcr.io/jjhidalgar/white-sabandija:latest` en cada push a `main`.

## Desarrollo local

```bash
python3 -m http.server 8000 --directory site
```

## Regenerar PDF imprimible

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --disable-gpu --no-pdf-header-footer \
  --print-to-pdf=site/black-sabandija-cheatsheet.pdf \
  "file://$PWD/cheatsheet.html"
```

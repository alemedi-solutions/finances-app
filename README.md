# 💸 Finanzas Personal — PWA

App de control de gastos personales. Funciona como app nativa en iPhone sin necesitar App Store.

---

## 🚀 Despliegue en 4 pasos

### Paso 1 — Instalar dependencias

Asegúrate de tener **Node.js 18+** instalado ([nodejs.org](https://nodejs.org)).

```bash
npm install
```

---

### Paso 2 — Generar los íconos de la app

Instala `sharp` (solo para generar íconos, no va al bundle):

```bash
npm install sharp --save-dev
node generate-icons.mjs
```

Esto crea todos los PNGs en `public/icons/`:
- Íconos para iPhone (180×180, 167×167, 152×152)
- Íconos PWA (192×192, 512×512)
- Splash screens para distintos modelos de iPhone
- Favicon

> **Opcional:** Reemplaza el SVG dentro de `generate-icons.mjs` con el logo
> de tu app antes de ejecutarlo.

---

### Paso 3 — Subir a GitHub

```bash
git init
git add .
git commit -m "feat: finanzas PWA inicial"
```

Crea un repositorio nuevo en [github.com](https://github.com/new) y luego:

```bash
git remote add origin https://github.com/TU_USUARIO/finanzas-app.git
git branch -M main
git push -u origin main
```

---

### Paso 4 — Publicar en Vercel

1. Ve a [vercel.com](https://vercel.com) e inicia sesión con tu cuenta de GitHub.
2. Click en **"Add New Project"**.
3. Importa el repositorio `finanzas-app`.
4. Vercel detecta Vite automáticamente — no necesitas cambiar nada.
5. Click en **"Deploy"**.
6. En ~1 minuto tendrás una URL como `https://finanzas-app.vercel.app`.

---

## 📱 Instalar en iPhone

1. Abre **Safari** en tu iPhone (debe ser Safari, no Chrome ni Firefox).
2. Entra a la URL de tu app en Vercel.
3. Toca el botón de compartir: **⬆ (cuadrado con flecha)**.
4. Desliza y toca **"Añadir a pantalla de inicio"**.
5. Escribe el nombre que quieras y toca **"Añadir"**.
6. ¡Listo! Aparece en tu pantalla de inicio con ícono propio.

La app abre en pantalla completa, sin barra de Safari, y **funciona sin conexión** gracias al Service Worker.

---

## 🧪 Probar en local antes de subir

```bash
npm run dev
```

Abre `http://localhost:5173` en tu navegador.

Para probar el modo producción con Service Worker activo:

```bash
npm run build
npm run preview
```

---

## 📁 Estructura del proyecto

```
finanzas-app/
├── public/
│   ├── icons/           ← Íconos PNG (generados por generate-icons.mjs)
│   └── favicon.ico
├── src/
│   ├── App.jsx          ← Toda la lógica y UI de la app
│   ├── main.jsx         ← Entry point + registro del Service Worker
│   └── index.css        ← Reset CSS + safe areas para iPhone
├── generate-icons.mjs   ← Script para generar íconos
├── vite.config.js       ← Config de Vite + PWA plugin
├── vercel.json          ← Config de Vercel (headers, rewrites)
├── index.html           ← Meta tags de PWA para iOS
└── package.json
```

---

## 🔧 Personalización

### Cambiar nombre de la app
Edita en `vite.config.js`:
```js
name: 'Mi App de Gastos',
short_name: 'Gastos',
```
Y en `index.html`:
```html
<title>Mi App de Gastos</title>
<meta name="apple-mobile-web-app-title" content="Gastos" />
```

### Cambiar color de la barra de estado
En `index.html` y `vite.config.js`:
```html
<meta name="theme-color" content="#TU_COLOR" />
```

### Cambiar ícono
Reemplaza el SVG en `generate-icons.mjs` y vuelve a ejecutar:
```bash
node generate-icons.mjs
```

---

## ✅ Checklist antes de publicar

- [ ] `npm install` ejecutado
- [ ] `node generate-icons.mjs` ejecutado (iconos en `public/icons/`)
- [ ] `npm run build` sin errores
- [ ] Repositorio subido a GitHub
- [ ] Proyecto importado en Vercel
- [ ] URL de Vercel abierta en Safari del iPhone
- [ ] App añadida a pantalla de inicio

---

## 🛠 Tecnologías

- **React 18** — UI
- **Vite 5** — Bundler
- **vite-plugin-pwa** — Service Worker + Web App Manifest automático
- **Workbox** — Caché offline
- **Vercel** — Hosting

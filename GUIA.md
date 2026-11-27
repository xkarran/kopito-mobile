# Kopito · Diario R — Guía de instalación (móvil)

**VERSION ACTUAL: v1.0 (27-11-2026)**

App de móvil instalable (PWA) para tu diario de trading por **R-múltiplos**.
Lee y escribe en el mismo Google Sheet que usa tu dashboard del PC, pero de
forma **segura**: el móvil solo toca **una fila cada vez** y **nunca** reescribe
todo el diario (por eso no puede borrarte los datos del PC).

---

## Resumen en 3 pasos

1. **Backend**: pega `BACKEND_addTrade.gs` en tu Apps Script y vuelve a implementar.
2. **Subir la app**: coloca la carpeta `kopito-mobile/` en una web (p. ej. GitHub Pages).
3. **Configurar**: abre la app, mete la **URL /exec** y tu **secret**, pulsa *Probar conexión* y *Actualizar*.

---

## Paso 1 · Instalar las acciones del móvil en el backend (OBLIGATORIO)

El móvil necesita unas acciones nuevas que **añaden/editan/borran una sola fila**.
Sin ellas, la app puede **leer** (pull) pero no guardar nada.

1. Abre tu Google Sheet → **Extensiones → Apps Script** (el mismo proyecto que ya
   usa el dashboard del PC).
2. **Borra tu función `doPost(e)` actual** (la del `push`). Apps Script no admite
   dos funciones con el mismo nombre. No borres nada más.
3. Pega **todo** el contenido de `BACKEND_addTrade.gs` al final del proyecto.
   - Ese archivo trae un `doPost(e)` nuevo que **conserva el `push`** del PC
     (sigue llamando a tu `pushAll`) y además enruta las seis acciones nuevas:
     `addTrade`, `updateTrade`, `deleteTrade`, `addGasto`, `updateGasto`, `deleteGasto`.
   - Reutiliza tu `checkSecret()`, `getSheet()` y nombres de hoja ya existentes.
4. **Implementar → Gestionar implementaciones → (tu web app) → Editar (lápiz) →
   Versión: Nueva versión → Implementar.** (Si no actualizas la versión, los
   cambios no salen.)
   - *Ejecutar como*: **Yo**
   - *Quién tiene acceso*: **Cualquier persona**
5. La URL `/exec` **no cambia** al reimplementar: es la misma que ya usas.

> Si algún día ves en la app el aviso *"El backend no conoce addTrade/updateTrade…"*,
> es que este paso no está hecho o no se reimplementó con **nueva versión**.

---

## Paso 2 · Publicar la app

Sube la carpeta **`kopito-mobile/`** completa a un hosting estático con **HTTPS**
(obligatorio para que funcione como PWA instalable). Opciones:

- **GitHub Pages**: sube la carpeta a un repositorio y actívalo en *Settings → Pages*.
- Cualquier hosting que sirva `index.html` por HTTPS.

Archivos de la carpeta (no borres ninguno):

```
kopito-mobile/
├── index.html            ← la app
├── manifest.json         ← metadatos PWA (instalable)
├── sw.js                 ← service worker (offline + instalable)
├── icon-192.png          ← icono
├── icon-512.png          ← icono
├── BACKEND_addTrade.gs   ← pegar en Apps Script (NO se sube a la web; es para el backend)
└── GUIA.md               ← esta guía
```

### Instalar en el móvil
- **Android (Chrome)**: menú ⋮ → *Añadir a pantalla de inicio / Instalar app*.
- **iPhone (Safari)**: *Compartir* → *Añadir a pantalla de inicio*.

---

## Paso 3 · Configurar la conexión

1. Abre la app → pestaña **Ajustes** (⚙️).
2. **URL del backend**: pega tu URL `/exec` del Apps Script.
3. **Secret**: escribe tu token (el **mismo** `API_SECRET` que tienes en el backend).
   El campo viene **vacío** a propósito; se guarda solo en tu móvil (por perfil).
4. Pulsa **Guardar conexión** y luego **Probar conexión** (llama a `action=test`).
5. Pulsa **↻ Actualizar** para descargar tus operaciones, cuentas, R y gastos.

---

## Cómo trabaja la app (seguridad de datos)

| Acción en el móvil      | Qué envía al backend                     | Riesgo |
|-------------------------|------------------------------------------|--------|
| Ver / Actualizar        | `action=pull` (solo lectura)             | ninguno |
| Añadir operación        | `addTrade` → **añade 1 fila**            | ninguno |
| Editar operación        | `updateTrade` → **cambia esa fila**      | ninguno |
| Borrar operación        | `deleteTrade` → **borra esa fila**       | ninguno |
| Añadir/editar/borrar gasto | `addGasto` / `updateGasto` / `deleteGasto` | ninguno |

- El móvil **NUNCA** usa `push` (que reescribe TODAS las hojas y podría borrarlo
  todo). Ese `push` queda solo para el dashboard del PC.
- Lecturas: `fetch` con *fallback* **JSONP** (`&callback=`) por si el móvil
  bloquea CORS.
- Escrituras: `POST` con `text/plain` (evita el *preflight* CORS de Apps Script)
  y *fallback* a formulario.
- Si no hay red, la app muestra los **últimos datos descargados** (caché local).

---

## Pantallas

1. **Resumen**: R total y equivalente en €, nº de operaciones, % ganadoras (R>0),
   R media, racha actual y mejor/peor racha, y R por cuenta.
2. **Nueva**: fecha, cuenta, R (teclado numérico) con vista previa del € según
   `R_Config`, y las preguntas de psicología de tu configuración.
3. **Histórico**: lista de operaciones (fecha, cuenta, R en verde/rojo, €),
   tocar para editar o borrar.
4. **Gastos**: ver/añadir/editar/borrar gastos.
5. **Ajustes**: URL, secret, *Probar conexión*, *Actualizar* y tema.

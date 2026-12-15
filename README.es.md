# Aprende Python para principiantes · Se ejecuta en el navegador

> Copyright (c) 2026 tsunmi. Bajo la [Tsunmi Source Available License v3.5](https://github.com/Prog-Tsunmi/About-Me/blob/main/LICENSE). Esta licencia aplica a este proyecto.

**Idioma:** [English](./README.en.md) · [Français](./README.fr.md) · [Español](./README.es.md) · [粵語](./README.yue.md) · [中文](./README.md)

Un tutorial de Python por niveles **100 % estático, sin backend**: 78 lecciones, 165 ejercicios con calificación automática, cubriendo siete bloques — Python básico / avanzado / ingeniería y publicación / web scraping / análisis de datos / desarrollo de juegos Pygame / práctica de integración de API. Todo el código se ejecuta localmente en el navegador con [Pyodide](https://pyodide.org/); el progreso se guarda en `localStorage`. Sin registro, sin servidor, sin base de datos.

El sitio tiene una página de guía integrada (`#/about`) que explica en una línea cómo funciona la calificación, el desbloqueo y los límites.

## Idiomas (desde 1.5.0; textos de funciones nuevas completados en 1.9.0)

La interfaz soporta chino simplificado, inglés, francés, español y 粵語. Los paquetes de idioma se fijan en `assets/i18n/*.js` en la compilación; no se llama a traducción en línea en tiempo de ejecución, por lo que el PWA sin conexión, el CSP y las fronteras de privacidad no cambian.

- Cambio: parámetro de URL `?lang=en|fr|es|yue`, o el selector de idioma arriba a la derecha; la elección se guarda en `localStorage['pycourse.lang']`.
- Inglés, francés y español son traducciones automáticas con terminología corregida manualmente; el cantonés usa caracteres tradicionales de Hong Kong con vocabulario cantonés común — un «cantonés escrito», no el cantonés hablado completo.
- Bloques de código, scripts de calificación, salidas y cuadros de entrada no se traducen; el contenido de `PRE / CODE / TEXTAREA / INPUT` queda igual.

## Funciones de la versión estable

- **1.9.0, seis novedades:** tema claro y ajustes de lectura (tamaño 15/16/18, tres interlineados; preferencias separadas en `pycourse.prefs`, independientes del progreso); cola de repetición espaciada de fallos (intervalos 1/3/7/21/45 días; se gradúa tras 5 rondas correctas; página `#/review`); meta diaria y racha (barra de meta, 🔥 días seguidos, mapa de calor 12 semanas / 84 celdas); centro de práctica (`#/practice`, armar hoja por bloque/dificultad/cantidad/filtro, una ronda a la vez); editor mejorado (números de línea, Tab/Shift+Tab, `Ctrl+/` comentario, emparejamiento de paréntesis y comillas, tiempo transcurrido); exportación de informe (`.md`) y certificado de finalización (PNG por Canvas; requiere las 78 lecciones + ≥6 exámenes aprobados).

- **1.9.2, remediación de seguridad:** tratadas las 15 alertas de Code scanning una a una — lista blanca de hosts CDN de Pyodide (`sw.js` / `pyWorker.js`), validación de origen de mensajes del Service Worker, texto de tarjetas de revisión con eliminación estable de etiquetas, regex ancladas para ejemplos de error, registro i18n parametrizado, decodificación de entidades en una sola pasada para el índice de búsqueda, productos intermedios de herramientas movidos a `.tmp/`; también se activaron las alertas de malware de Dependabot. Funciones y contenido sin cambios. Ver [`docs/SECURITY-REVIEW-1.9.2.md`](./docs/SECURITY-REVIEW-1.9.2.md).
- **1.9.1, endurecimiento:** vulnerabilidades de dependencias a cero (`tar` fijado a 8.1.8), Dependabot y `SECURITY.md` añadidos, puertas de calidad CI (contenido/textos/sintaxis/ejemplos ejecutables), CodeQL en `security-extended`, workflows con privilegios mínimos + acción fijada por SHA, copia de seguridad del sistema Android desactivada. Funciones y contenido sin cambios.

Desde 1.4.0 el sitio mantiene una sola versión estable; ya no hay canal Beta, y las antiguas funciones Beta son capacidades por defecto:

- PWA sin conexión completa: cachea el shell del sitio, el núcleo de Pyodide y las dependencias; las lecciones abren y Python corre incluso sin red.
- Ejercicios aleatorios: saca de «fallos no resueltos» o «todos los ejercicios»; puede cambiar de pregunta y acumular los aciertos de la ronda.
- Búsqueda global: `⌘K` / `Ctrl+K`; busca en capítulos, secciones y ejercicios; el índice se genera en build por `tools/build-search-index.mjs` en `assets/search-index.json`, coincidencia local en runtime, usable sin red.
- Cuaderno de fallos mejorado: filtro por bloque, orden por error reciente o número de errores, historial de resueltos, marcado manual.
- Estadísticas mejoradas: aciertos acumulados 28 días, días activos, mejor día, bloque más débil, calendario de 28 días.
- El progreso queda solo en el dispositivo; sin cuenta ni subida; el runtime de Python carga a demanda.

Endurecimiento de seguridad y SEO: CSP restringe orígenes de script/conexión, mejora HTTPS, avisos de uso y copyright, `robots.txt`, `sitemap.xml`, meta description estándar. Pyodide solo carga tras pulsar «Ejecutar / Enviar».

Diseño visual referenciado de <https://learn-py.org/>: fondo oscuro + acento verde menta; inicio = título grande + tarjetas de ejemplo ejecutables + catálogo de siete bloques; página de capítulo = lista izquierda + cuerpo/ejercicios al centro + TOC de sección a la derecha.

---

## 1. Estructura de archivos

```
python-course/
├── index.html                  # Página única de entrada (shell: marca, nav, progreso global, #view, footer, toast)
├── assets/
│   ├── css/
│   │   └── style.css           # Estilos globales (tema oscuro, tres columnas, bloques de código, tarjetas, responsive)
│   ├── icons/                  # Iconos SVG PWA 192 / 512
│   ├── i18n/                  # Paquetes estáticos cinco idiomas (en / fr / es / yue)
│   └── js/
│       ├── app.js              # Routing, inicio, render de capítulos, calificación, desbloqueo, interacción (entrada ES module)
│       ├── i18n.js             # Selección de idioma, diccionario estático, localización DOM/títulos/atributos
│       ├── pyRunner.js         # Hilo principal: ciclo de vida Worker, timeout, cola serial, API pública
│       ├── pyWorker.js         # Dentro del Web Worker: carga Pyodide, ejecución y harness de calificación
│       ├── progress.js         # Capa localStorage v2 (hecho, borradores, notas, fallos, exámenes, actividad, import)
│       └── highlight.js        # Resaltado de sintaxis Python autónomo (sin dependencias)
├── content/
│   ├── curriculum.js           # Ensamblaje: fusiona siete bloques, orden plano, inyección _sid, consultas
│   ├── exams.js                # 8 exámenes: 6 unitarios de bloque + 1 final completo (preguntas existentes)
│   ├── basic.js                # Python básico (14 lecciones)
│   ├── advanced.js             # Python avanzado (13 lecciones)
│   ├── engineering.js           # Ingeniería y publicación (6 lecciones)
│   ├── crawler.js              # Web scraping Python (11 lecciones)
│   ├── data.js                 # Análisis de datos Python (10 lecciones)
│   └── pygame.js               # Desarrollo de juegos Pygame (12 lecciones)
├── tools/                      # Solo auto-test de desarrollo; toda la carpeta puede borrarse al desplegar
│   ├── dump-tasks.mjs          # Exporta preguntas a .tmp/tasks.json
│   ├── validate.py             # Ejecuta «respuesta de referencia + script» con Python local; confirma que todo pasa
│   ├── browser-test.py         # E2E Playwright (inicio/calificación/desbloqueo/recarga/borrador)
│   ├── check-exams.mjs         # Prueba de coincidencia: referencias de examen, pertenencia, cobertura final
│   ├── feature-test.py         # E2E de funciones nuevas (modo/notas/fallos/stats/tarjeta/examen/import-export)
│   ├── stable-test.py          # PWA estable, CSP, pack sin conexión, Python offline, práctica y calendario
│   ├── dump-blocks.mjs         # Exporta bloques ejecutables a .tmp/blocks.json
│   ├── run-blocks.py           # Ejecuta en lote todos los bloques de ejemplo
│   ├── check-blocks.py         # Compara salida real con referencia estática bloque a bloque en el navegador
│   └── build-mobile.mjs        # Copia el sitio a www/ para empaquetado Capacitor
├── manifest.webmanifest        # Manifiesto PWA (instalación estable, ventana independiente)
├── sw.js                       # Service Worker offline (shell + runtime Pyodide)
├── robots.txt / sitemap.xml    # Instrucciones para buscadores
├── capacitor.config.json       # Config shell Android Capacitor (appId / webDir / https scheme)
├── .github/workflows/android.yml # GitHub Actions: build y release del APK debug estable
├── package.json                # Marca ESM + dependencias Capacitor y scripts de build Android
└── README.md
```

**La previsualización en navegador no tiene paso de build:** los módulos ES cargan directo; basta recargar tras editar, sin instalar dependencias. Solo para el APK Android se necesitan `npm install`, Capacitor y el SDK Android.

### APK Android

El proyecto se empaqueta con una **shell Capacitor WebView**, no reescritura nativa Android:

- La app sigue siendo el mismo sitio estático dentro del WebView del sistema; el progreso `localStorage`, notas, fallos y exámenes se guardan en el sandbox de la app.
- `npm run build:mobile` copia `index.html`, `assets/`, `content/` a `www/`, sin variables de canal.
- El workflow `.github/workflows/android.yml` instala Node 22, Java 21, SDK Android, genera un proyecto `android/` temporal, corre `gradle assembleDebug` y sube `app-debug.apk` como artifact de Actions.
- El APK comparte origen y funciones con la web; primer arranque en estable. Versión controlada por `package.json`; actualmente `1.9.0`, publicada como `v1.9.0-android`. En local, `npm run android:apk` sincroniza web, escribe versión y construye en un paso.
- Build manual (Java 17+, SDK Android 35 en local):

```bash
npm install
npx cap add android      # primera vez
npm run android:apk      # sincroniza web, escribe versionCode/versionName, construye APK debug
# Salida: android/app/build/outputs/apk/debug/app-debug.apk
```

- El APK debug puede instalarse directamente; el paquete de release necesita tu propio keystore, nunca se commitea.
- **El primer arranque necesita red para bajar Pyodide** (~10 MB); el uso totalmente offline exige preempaquetar Pyodide y pandas / BeautifulSoup, lo que aumenta bastante el tamaño.
- La exportación en la app usa el panel de compartir del sistema para guardar el JSON en archivo o enviarlo a otra app; la importación usa el selector de archivos del sistema.
- El botón atrás de Android está conectado al routing: vuelve a la página anterior si la hay; en inicio, otra pulsación cierra la app.

---

## 2. Previsualización local

Debe abrirse por servidor HTTP (los módulos ES y `fetch` se bloquean bajo `file://`).

```bash
cd python-course
python3 -m http.server 8000
# Abrir http://localhost:8000
```

O:

```bash
npx serve .          # o npx http-server -p 8000
```

> El primer «Ejecutar» baja Pyodide del CDN (~10 MB), esperar 5–20 s; después va rápido. pandas / beautifulsoup4 también descargan la primera vez; la parte superior / zona de calificación muestra «Cargando xxx».

---

## 3. Desplegar en GitHub Pages

1. Crea un repositorio (o usa uno personal existente) y sube todos los archivos de `python-course/`.
   - Para la raíz `https://username.github.io/`: coloca `index.html`, `assets/`, `content/` en la raíz.
   - Para subruta `https://username.github.io/python-course/`: sube toda la carpeta `python-course/` (todas las referencias son relativas, sin cambios de config).
2. Repo **Settings → Pages**: Source = `Deploy from a branch`, Branch = `main`, carpeta = `/ (root)`.
3. Espera 1–2 min y visita la dirección de Pages.
4. Conviene borrar `tools/` y `package.json` (no afecta, pero no hace falta exponerlos).

Nota: GitHub Pages usa HTTPS y Pyodide carga de un CDN HTTPS, sin contenido mixto; dominio personalizado igual.

---

## 4. Funciones y detalles de implementación

### Routing

- `#/` inicio; `#/lesson/<chapterId>` página de capítulo; `#catalog-<tag>` ancla de bloque.
- `#/stats` estadísticas; `#/wrong` cuaderno de fallos; `#/notes` mis notas; `#/exams` centro de exámenes; `#/exam/<examId>` examen único.
- `#/lesson/<id>?task=<taskId>` enfoca un fallo concreto; `?focus=notes` baja a las notas de la lección.
- El orden lo decide `content/curriculum.js` (básico → avanzado → ingeniería → scraping → análisis).

### Modos, niveles y desbloqueo

- Todos los ejercicios de una lección pasados (cada `task` hecho) → lección completada; las lecciones sin ejercicio usan «Marcar lección completada».
- Tres modos, persistidos en el campo `mode`:
  - **Guiado `guided`:** la siguiente se desbloquea al completar la anterior; aprendizaje sistemático desde cero.
  - **Libre `free`:** todas desbloqueadas; ejercicios siguen calificándose; para cubrir lagunas.
  - **Repaso `review`:** todas desbloqueadas; la página resalta tarjetas de repaso y notas; repaso rápido pre-examen.
- Compatibilidad con el campo antiguo `free`: `free=true` = modo Libre; archivos viejos siguen leyéndose.
- Clave de progreso: `localStorage['pycourse.progress.v1']`, estructura v2:

```json
{
  "v": 2, "mode": "guided", "free": false, "last": "basic01",
  "done": {"basic00": true}, "task": {"basic01-t1": true},
  "drafts": {"basic01-t2": "print(...)"},
  "notes": {"basic01": "Mi comprensión..."},
  "wrong": {"basic01-t2": {"count": 1, "lastAt": 0, "message": "…", "resolved": false}},
  "exams": {"unit-basic": {"best": 3, "bestTotal": 4, "passed": true, "attempts": 1}},
  "activity": {"2026-12-07": {"runs": 1, "passes": 2, "fails": 1}},
  "updated": 0
}
```

Tras recargar: hecho, borradores, notas, fallos, exámenes, actividad y última lección visitada se conservan.

### Ayudas, notas, fallos y estadísticas

- **Nivel:** auto `Principiante / Intermedio / Desafío` según cantidad/tiempo; en tarjetas y barras de título.
- **Tarjetas de repaso automáticas:** extraídas de subtítulos, listas de puntos, consejos/avisos y primer párrafo; popup; sin material manuscrito aparte.
- **Notas:** textarea al final del cuerpo de cada lección; autoguardado; `#/notes` las ve, borra y vuelve a la lección.
- **Cuaderno de fallos:** el fallo registra motivo, conteo y fecha reciente; al pasar la misma pregunta se marca resuelta; `#/wrong` vuelve y enfoca.
- **Estadísticas:** `#/stats` muestra capítulos hechos, ejercicios pasados, racha, precisión 7 días, progreso de siete bloques, barras de actividad 7 días y exámenes.

### Respaldo y migración

El pie de barra lateral, la guía y la página de bloqueo ofrecen «Exportar / Importar progreso»:

- **Exportar:** snapshot v2 de `localStorage` empaquetado en `xiaobai-python-progress-YYYY-MM-DD.json`, con capítulos hechos, preguntas pasadas, borradores, notas, fallos, exámenes, actividad, última lección y modo, más metadatos `app / v / exportedAt / counts`.
- **Importar:** tras elegir archivo, verifica origen y versión (v1/v2), muestra resumen «N lecciones / N preguntas / N borradores / N notas / N fallos / hora de exportación» y registros sin correspondencia; al confirmar elige:
  - **Fusionar:** conserva el local; unión de hecho, borradores, notas, fallos, exámenes y actividad (mismo id = archivo importado); para dos dispositivos a medias.
  - **Sobrescribir:** reemplaza todo (hecho, notas, fallos, exámenes, actividad, modo); para restaurar copia; si no se marca «importar también borradores/notas», se conserva lo local.
- Tras importar se re-renderiza; progreso superior, bloqueos, estado de preguntas y borradores actúan al instante; formato inválido, origen ajeno o versión no v1/v2: solo aviso, no escribe.
- Sigue 100 % offline, sin cuenta; la migración entre dispositivos va por este JSON.

### Exámenes unitarios y final

- `content/exams.js` define 8 hojas: `unit-basic / unit-advanced / unit-engineering / unit-crawler / unit-data / unit-pygame / unit-api` siete unitarios, más `final` completo.
- Todos los `taskIds` referencian solo preguntas existentes (sin banco nuevo); `tools/check-exams.mjs` valida integridad, pertenencia y cobertura final.
- Desbloqueo: unitario = todos los capítulos del bloque; final = 78 lecciones; modos Libre/Repaso permiten adelanto.
- Examen en `examSession` independiente: envío pregunta a pregunta, calificación y crono propios, auto-entrega al tiempo; notas en `exams`, no tocan el progreso normal, pero los fallos entran al cuaderno.
- Ambos aprueban al 60%; se puede repetir; se guarda el mejor historial y el estado de aprobado.

### Protocolo de calificación

Campos del objeto pregunta:

```js
{
  id: 'data6-t1', title: 'Suma agrupada multi-indicador',
  mode: 'tests',            // 'tests' corre aserciones ocultas; 'output' compara la salida impresa
  prompt: '<p>HTML del enunciado</p>',
  starter: '...',           // código inicial
  tests: '...',             // script de aserciones Python (mismo namespace que el usuario)
  expect: '...',            // stdout esperado en modo output
  hint: '...', solution: '...',
  packages: ['pandas']      // paquetes Pyodide a precargar
}
```

Flujo (`pyRunner.js` planifica; `HARNESS` en `pyWorker.js` ejecuta):

0. Pyodide y el código del usuario corren en un Web Worker aislado; el hilo principal solo envía mensajes, muestra estado y gestiona el timeout de 30 s. Al expirar, `terminate()` directo; un bucle infinito no congela la página; la siguiente ejecución reconstruye el entorno.
1. Compilación con `ast.PyCF_ALLOW_TOP_LEVEL_AWAIT`: `async/await` de nivel superior posible.
2. `exec` en un namespace **nuevo** `{"__name__": "__main__"}`; sin fugas entre ejecuciones.
3. `print` se duplica a un buffer y se asigna a `out_text`; el script puede asertar sobre la salida.
4. El script de calificación sigue al código en el mismo namespace; `assert` fallido → `fail`, todo pasa → `pass`.
5. Resultados en `__PYRESULT__ + json`; la UI recibe `status/output/message/line`.

Modo `output`: normaliza y compara línea a línea estricto (recorta espacios de fin, quita líneas vacías extremas).

### Resaltado

`highlight.js` es un escáner léxico escrito a mano (palabras clave, built-ins, cadenas con comillas triples y prefijos, números, comentarios, operadores, llamadas); sin librerías, así que se ve bien offline (el código solo no corre).

### Paquetes de terceros

`ensurePackages()` llama primero `pyodide.loadPackage(name)`; si no está en la distribución oficial, cae a `micropip.install(name)`. Al entrar al capítulo pre-descarga los paquetes en segundo plano, evitando bajar al pulsar Ejecutar.

---

## 5. Añadir tus propias lecciones

Añade un objeto en `content/*.js` (`curriculum.js` lo recoge e inyecta `_sid`):

```js
{
  id: 'basic10', num: 'Básico 10', title: 'Nueva lección', type: 'practice', minutes: 30,
  desc: 'Intro en una frase',
  intro: 'Entradilla de la lección',
  sections: [
    { h: 'Título de subsección', p: ['Párrafo…'], code: [{ cap: 'Ejemplo', run: true, code: String.raw`print(1)`, out: '1' }],
      tip: 'Consejo', warn: 'Aviso', list: ['Punto clave'] }
  ],
  tasks: [ /* ver protocolo arriba */ ]
}
```

Tras añadir, corre los auto-tests (sección 6) y confirma la respuesta de referencia.

---

## 6. Comandos de auto-test (desarrollo)

```bash
# 1) Exportar preguntas
node tools/dump-tasks.mjs

# 2) Verificar con Python local: 165 respuestas de referencia pasan; el starter no pasa solo
python3 tools/validate.py

# 3) Servir y correr E2E (playwright + chromium local)
python3 -m http.server 8123 &
python3 tools/browser-test.py

# 4) E2E de funciones nuevas (modo, notas, fallos, stats, tarjeta, examen, import/export)
python3 tools/feature-test.py

# 5) Coincidencia código exámenes / banco
node tools/check-exams.mjs

# 6) Ejecutar en lote todos los bloques y comparar salida estática
node tools/dump-blocks.mjs
python3 tools/run-blocks.py
python3 tools/check-blocks.py

# 7) Estructura y referencias de las hojas
node tools/check-exams.mjs

# 8) Consistencia de cles de cinco idiomas (mismo script CI; código 1 si falta traducción)
node tools/check-i18n.mjs
```

**Obligatorio antes de commit (igual a `.github/workflows/ci.yml`):** índice de búsqueda sin deriva (`npm run build:index` y luego `git diff --exit-code -- assets/search-index.json`), sintaxis JS completa `node --check`, `validate.py`, `check-exams.mjs`, `check-i18n.mjs`. Automáticos en CI.

**A correr en local antes de release** (E2E navegador, Chromium real + CDN Pyodide, fuera de CI): `dump-blocks.mjs` + `check-blocks.py` (150/150), `stable-test.py`, `feature-test.py`, `search-test.py`, `theme-test.py`, `srs-test.py`, `goal-test.py`, `practice-test.py`, `editor-test.py`, `report-test.py`.

Política de seguridad y reporte: ver [`SECURITY.md`](./SECURITY.md); conclusiones 1.9.1 en [`docs/SECURITY-REVIEW-1.9.1.md`](./docs/SECURITY-REVIEW-1.9.1.md), alertas y remediación 1.9.2 en [`docs/SECURITY-REVIEW-1.9.2.md`](./docs/SECURITY-REVIEW-1.9.2.md).

Resultados medidos antes de esta entrega:

- 165 / 165 respuestas de referencia pasan la calificación local; ningún starter pasa solo.
- `taskIds` de las 8 hojas resolubles, pertenencia correcta, final cubre siete bloques; `node tools/check-exams.mjs` OK.
- E2E de funciones nuevas (`feature-test.py` 21/21): cambio de tres modos; notas autoguardadas y conservadas; fallos al cuaderno, resolución automática al pasar; datos de stats; popup de tarjeta; calificación pregunta a pregunta, registro y repetición; import/export v2 (notas/fallos) OK; sin desbordamiento horizontal a 320 px.
- Navegador: inicio 7 bloques, 78 lecciones, 165 preguntas; sidebar 15 entradas (14 lecciones + catálogo);
- Marcar `basic00` hecho → `basic01` desbloqueado → dos preguntas seguidas → capítulo «✓ Completado» → botón siguiente activo;
- Tras recargar, estado de capítulo/pregunta/borrador conservado; acceso directo a `basic02` OK;
- Modo Libre desbloquea capítulos; calificación pandas OK (~10,7 s la primera, carga incluida); bloques inline con salida; 0 errores en consola;
- Bucle infinito `while True: pass` terminado a los 30 s con aviso; página no se congela; recuperación normal después;
- Export/import: metadatos y stats correctos; fusión con progreso vacío coherente; sobrescritura correcta; borradores locales conservados si no se marca; archivo inválido rechazado sin diálogo;
- 78 capítulos sin error; 150 bloques «ejecutables» en lote, 0 errores, 150/150 coincidencia (orden, tiempos, logs normalizados); otros 38 sin botón (dependen de `input()`, sqlite3, red/archivos reales, o muestran errores a propósito).

---

## 7. Limitaciones conocidas (de antemano)

1. **Red necesaria:** runtime Pyodide (~10 MB) y pandas / beautifulsoup4 desde jsDelivr. `pyRunner.js` prueba `gcore.jsdelivr.net`, `testingcf.jsdelivr.net`, `cdn.jsdelivr.net` en orden; si ninguno, aviso claro. Primera vez segundos a decenas de segundos; luego cache del navegador.
2. **Sin `input()`:** no hay stdin; los ejercicios evitan entrada interactiva. Casos de entrada: ejecuta en local.
3. **`sqlite3` no disponible en Pyodide:** ejemplos crear/insertar/consultar del scraper-08 marcados «en local»; los ejercicios escriben cadenas SQL para calificar.
4. **Ejemplos de red no corren:** código real `requests` / `urllib` marcado «en local» (sockets limitados, CORS/origen). La calificación usa solo cadenas locales y lógica pura.
5. **Límites de hilos/procesos:** sin multithreading/multiproceso real; ejemplos `threading` marcados «en local»; `async/await` totalmente soportado.
6. **Sin sincronización automática entre dispositivos:** sin cuenta/nube; migración manual por export/import (borradores incluidos).
7. **matplotlib no corre en el navegador:** demasiado grande, render distinto; ejemplos de gráficos marcados «en local»; la calificación solo prueba preparación de datos (agrupación, bins, interanual), pandas puro.
8. **Progreso local:** `localStorage`; cambiar de navegador/limpiar cache/dispositivo lo pierde; exporta un JSON periódicamente.
9. **Calificación por aserciones, no sandbox:** script y código comparten namespace; en teoría el usuario podría reescribir variables. Es sitio de aprendizaje, no sistema de exámenes.
10. **Sin cuenta, ranking ni backend:** estático para web personal; toda la lógica en el navegador.
11. **Carga inicial lenta:** arranque en frío de Pyodide 5–20 s (más con red mala); normal; la página muestra estado.
12. **Máximo 30 s por ejecución:** en Worker; pasado, parada forzada con aviso «bucle infinito o cálculo excesivo». Protege la página; la práctica normal está muy por debajo. Cálculos largos: divídelos o ejecuta en local.
13. **Ventanas y sonido Pygame:** las lecciones del navegador corren en Surface fuera de pantalla y se califican solas; `display.set_mode()`, eventos reales de teclado/ratón y audio necesitan `pygame-ce` local.
14. **Móvil:** responsive (sidebar colapsada <1080 px, una columna <720 px), pero programar en teléfono es limitado; recomendado escritorio.

---

## 8. Mapa de contenido

| Bloque | Lecciones | Capítulos representativos |
| --- | --- | --- |
| Python Básico | 14 | Instalación y primer programa / List y Tuple / Funciones / OOP / ficheros y json-csv |
| Python Avanzado | 13 | Métodos mágicos / metaclases / hilos y procesos / decoradores / dataclass / async-await |
| Ingeniería y Publicación | 6 | pyproject.toml / ruff / pytest / logging / empaquetar y publicar en PyPI |
| Web Scraping | 11 | Límites de cumplimiento / BeautifulSoup / paginación y backoff / API / sqlite3 / proyecto final |
| Análisis de Datos | 10 | DataFrame / filtrado / limpieza / tablas pivote / merge / visualización / dos proyectos |
| Pygame | 12 | Surface / dibujo / HUD de texto / sprites / colisión / animación / mapas de tiles / juego de monedas |

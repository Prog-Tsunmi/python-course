# Política de seguridad

**Idioma:** [English](./SECURITY.en.md) · [Français](./SECURITY.fr.md) · [Español](./SECURITY.es.md) · [粵語](./SECURITY.yue.md) · [中文](./SECURITY.md)

## Versiones compatibles

| Versión | Estado | Notas |
| --- | --- | --- |
| 1.9.x | ✅ Se aceptan informes de vulnerabilidades | Sitio en línea y APK actuales |
| ≤ 1.8.x | ❌ Ya no se mantiene | Por favor, actualice a 1.9.x |

El sitio se publica mediante GitHub Pages; el APK se publica mediante GitHub Releases. Las cachés sin conexión de versiones antiguas son reemplazadas automáticamente por el Service Worker, sin necesidad de acción manual.

## Cómo informar una vulnerabilidad

**No abra** un Issue público. Por orden de preferencia:

1. **Informe privado de vulnerabilidades de GitHub**: en `Security` del repositorio → `Report a vulnerability` (Private vulnerability reporting).
2. Si esa entrada no está disponible, use el contacto que aparece en la página `Security` del repositorio, con el asunto prefijado como `[SECURITY]`.

Por favor, incluya en la medida de lo posible: versión afectada / punto de entrada (web, PWA, APK, scripts de construcción), pasos de reproducción o PoC mínimo, evaluación del impacto (fuga de información / manipulación / denegación de servicio) y su entorno (versión del navegador o versión de Android).

**Plazos de respuesta**: acuse de recibo en 3 días laborables, evaluación inicial en 7 días laborables; tras publicar la corrección, le mencionaremos en las notas de Release (a menos que prefiera permanecer anónimo).

## Fronteras de seguridad (léalo primero; evita una ronda de comunicación)

**Este proyecto es un sitio didáctico, no una frontera de seguridad.**

- **El entorno de calificación no está aislado.** Los ejercicios se ejecutan en Pyodide (CPython compilado a WebAssembly) dentro de su propio proceso del navegador. Solo puede leer y escribir el sistema de archivos virtual de la página y nunca toca su disco real; sin embargo, **no lo trate** como un entorno aislado para ejecutar código de terceros no confiable.
- **Los datos de aprendizaje están en su dispositivo.** El progreso, las notas, la lista de fallos, los objetivos diarios, etc. se guardan en el `localStorage` / IndexedDB del navegador, o en el directorio privado de la aplicación dentro del APK. No hay sistema de cuentas ni se sube nada a ningún servidor. Borrar los datos del navegador o desinstalar la aplicación lo elimina todo; esto es por diseño, no un defecto.
- **El APK está firmado en modo debug.** El APK de Releases está firmado con el keystore debug predeterminado de Android (`android:debuggable` en true) y está pensado para instalación personal y pruebas internas. **No es adecuado** para distribución pública ni para manejar datos sensibles.
- **Runtime de terceros.** El runtime de Python (Pyodide) se carga desde jsDelivr en la versión fijada `v0.26.4`, con respaldo de tres fuentes. Actualmente no se aplica SRI (limitado por la carga dentro del worker); esta es una exposición conocida de la cadena de suministro: si el CDN fuera comprometido, el riesgo recae sobre el runtime. Mitigaciones: el CSP del sitio solo permite el origen jsDelivr, y las versiones ya descargadas siguen funcionando desde la caché sin conexión.
- **Estado del CSP.** `default-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `frame-src 'none'`; no obstante, `script-src` debe mantener `'unsafe-eval'` y `'wasm-unsafe-eval'` (requisito imprescindible de Pyodide para compilar Python), y `style-src` mantiene `'unsafe-inline'`. Son compensaciones deliberadas; no se aceptarán informes que pidan «quitar eval».
- **GitHub Pages no envía cabeceras de seguridad.** No pueden definirse `X-Content-Type-Options`, `Strict-Transport-Security` ni cabeceras `Content-Security-Policy`; la política del sitio solo surte efecto mediante la etiqueta `<meta>` CSP de `index.html`.

## Fuera de alcance

- Problemas que requieren un dispositivo rooteado / con jailbreak.
- CVEs públicos de las propias dependencias (los sigue Dependabot; se aceptan PR para actualizarlas).
- Corrección del contenido, calidad de la traducción y experiencia de UI de las lecciones → use un Issue normal.
- Ingeniería social, acceso físico o ataques contra la propia cuenta de GitHub.

## Estado del endurecimiento de la cadena de suministro y del repositorio

- Las vulnerabilidades de dependencias se siguen con `npm audit` y Dependabot; `@capacitor/*` solo actualiza parches; las versiones mayores se suben manualmente con pruebas de regresión.
- Los workflows usan por defecto `contents: read`; solo el job de release eleva a `contents: write`. Todas las acciones de terceros están fijadas por SHA de commit; las actualizaciones llegan solo mediante PR de Dependabot.
- CodeQL cubre `actions` / `javascript-typescript` / `python` con el conjunto de consultas `security-extended`.
- Antes de confirmar, ejecute las comprobaciones locales de integridad de contenido y sintaxis (ver `.github/workflows/ci.yml`).

## Licencia

Este proyecto utiliza la Tsunmi Source Available License v3.5 (no es una licencia OSI de código abierto); consulte `LICENSE` en la raíz del repositorio. La investigación de seguridad dentro de un alcance razonable está permitida: puede probar en **su propia** implementación o copia local, pero no puede distribuir versiones modificadas sobre esa base.

Copyright (c) 2026 tsunmi.

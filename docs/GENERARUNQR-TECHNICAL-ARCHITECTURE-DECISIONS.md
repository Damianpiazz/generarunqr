# GenerarUnQR — Arquitectura Técnica y Decisiones (MVP, Fase 1)

| Campo | Valor |
| --- | --- |
| Producto | GenerarUnQR |
| Documento | Arquitectura Técnica y Decisiones (Technical Architecture & Decisions) |
| Fase | MVP — Fase 1 |
| Versión | 1.1 |
| Estado | Aprobado para implementación de payloads y exportación (decisiones Q-01, S-08, Q-06 y Q-07 cerradas) |
| Última actualización | 14/12/2026 |
| Archivo | `docs/03-technical/GENERARUNQR-TECHNICAL-ARCHITECTURE-DECISIONS.md` |
| Documento de entrada | `docs/GENERARUNQR-PRD-MVP-PHASE-1.md` (PRD v1.0, aprobado para revisión) |
| Autoridad sobre | Decisiones técnicas, estructura de código, contratos internos, ADR, matriz tecnológica y secuencia de implementación |
| Sin autoridad sobre | Producto, alcance funcional, reglas de negocio, tokens visuales y copy final |
| Audiencia | Desarrolladores, tech leads y agentes de codificación que implementen la Fase 1 |
| Ámbito | Frontend Next.js de la Fase 1; el backend futuro se describe solo como contrato y estrategia de evolución |

---

## 1. Información del documento y control de versiones

### 1.1. Historial de cambios

| Versión | Fecha | Descripción |
| --- | --- | --- |
| 1.0 | 14/12/2026 | Versión inicial. Fija la arquitectura de la Fase 1, selecciona tecnologías con alternativas evaluadas, define el modelo de dominio QR, el contrato para el backend futuro, 13 ADR, la matriz de decisión técnica y 8 fases de implementación sin fechas. |
| 1.1 | 14/12/2026 | Cierra Q-01/S-08 (tamaño de PDF como ancho total del símbolo, zona de silencio incluida, A4, escala 100 %), Q-06 (vCard 3.0 y mapeo de seguridad WiFi) y Q-07 (`https://` implícito y normalización de URL). Añade las decisiones aprobadas D-01 a D-04 en 18.3, concreta los formatos de payload en 8.8.1–8.8.3, las reglas de exportación PDF en 8.7 y los criterios de finalización de F2/F5. No cambia la arquitectura, el stack ni el alcance. |

### 1.2. Convenciones del documento

| Convención | Significado |
| --- | --- |
| **(decisión)** | Elección cerrada. Implementar tal como se describe; cambiarla exige un ADR nuevo o una revisión de su ADR. |
| **(supuesto)** | Afirmación no verificada con una fuente autoritativa en la fecha del documento. Debe validarse antes de depender de ella. |
| **(propuesto)** | Objetivo numérico o umbral de calidad no medido todavía. Se contrasta con mediciones reales. |
| **Fase 1** | Componente, flujo o archivo que se implementa en este MVP. |
| **Futuro (no implementado)** | Componente previsto que **no** existe en el repositorio ni se despliega en la Fase 1. En diagramas se dibuja con línea discontinua y se etiqueta explícitamente. |
| `FR-###` / `NFR-###` / `US-###` | Identificadores del PRD v1.0 (`docs/GENERARUNQR-PRD-MVP-PHASE-1.md`). Este documento no los redefine ni los amplía. |
| `ADR-###` | Decisión registrada en la sección 14. |
| `P-###`, `C-###`, `DT-###` | Principio, restricción y deuda técnica, respectivamente. |
| `D-###` | Decisión técnica aprobada que cierra una pregunta abierta o un supuesto. Se registra en 18.3 con su fecha, su alcance y sus casos de validación; sustituye a la pregunta correspondiente. |

Regla de lectura: si una afirmación de este documento contradice el PRD, prevalece el PRD y este documento debe corregirse. Si el PRD es ambiguo, la ambigüedad se registra en la sección 18 y no se resuelve por conveniencia de implementación.

### 1.3. Relación con los demás documentos

| Documento | Relación |
| --- | --- |
| `docs/GENERARUNQR-PRD-MVP-PHASE-1.md` | Fija **qué** y **por qué**. Este documento fija **cómo** y **con qué**. Los límites de payload, ECC, tamaños de exportación, eventos y slots publicitarios se toman de allí sin reinterpretarlos. |
| `docs/design-system/` | Única fuente de verdad de tokens, tipografía, radios, elevación y patrones de componentes. Este documento no crea ni modifica tokens. |
| `docs/prototype/` | Referencia visual y de estados (1440 / 768 / 390 px). No define comportamiento técnico. |
| `docs/CONTRIBUTING.md`, `docs/CI-CD.md`, `docs/COMMANDS.md` | Convenciones de trabajo, pipeline y comandos existentes. Este documento no los reemplaza. |
| `generarunqr-web/AGENTS.md` | Reglas específicas del subproyecto Next.js. |
| `QR Generation & Compatibility Specification` | Pendiente en el PRD. Cuando exista, desarrollará las reglas de codificación de bajo nivel. Este documento define el **modelo y los contratos** de payload, no la tabla completa de casos de escaneo. |

### 1.4. Qué resuelve este documento

Un desarrollador o agente debe poder implementar la Fase 1 sin tomar decisiones adicionales de arquitectura: qué dependencias añadir, dónde vive cada responsabilidad, cómo se representa un QR, cómo se valida, cómo se exporta, cómo se configura por entorno, qué se prueba y qué no, y cómo se conectará un backend independiente sin reescribir el frontend.

---

## 2. Resumen ejecutivo

### 2.1. La arquitectura en una frase

Un sitio **estático** generado con **Next.js 16.5.1 (App Router, `output: 'export'`)** que sirve HTML, metadatos SEO y una isla de cliente; toda la generación, personalización y exportación de QR ocurre **en el navegador**, sin backend, sin base de datos, sin autenticación y sin persistencia, con un **contrato HTTP explícito** reservado para el backend independiente futuro.

### 2.2. Decisiones estructurales

| # | Área | Decisión (resumen) | ADR |
| --- | --- | --- | --- |
| 1 | Framework y renderizado | Next.js 16.5.1, App Router, exportación estática (`output: 'export'`), Server Components para el armazón y el contenido SEO, un único límite de cliente para el generador | ADR-001 |
| 2 | Frontera con el servidor | Cero Route Handlers y cero Server Actions en la Fase 1; el build estático falla si se introducen | ADR-001, ADR-011 |
| 3 | Generación de QR | `qr-code-styling@1.9.2` encapsulada en un adaptador propio; `qrcode-generator` (dependencia transitiva) solo para conocer el número de módulos y calcular la zona de silencio en módulos | ADR-003 |
| 4 | Modelo de dominio | Constructores de payload puros y tipados, unión discriminada por `type`, sin dependencia de React, DOM ni librería de render; el payload es una cadena opaca para el renderizador | ADR-004 |
| 5 | Validación | `zod@4.6.7` como única fuente de verdad de validación y de tipos inferidos; la misma función pura se usa en formulario y en construcción de payload | ADR-005 |
| 6 | Formularios y estado | React Hook Form + `@hookform/resolvers` para el formulario activo; `useReducer` para el estado del generador y borradores por tipo; sin librería global de estado | ADR-006 |
| 7 | Exportación | SVG como representación canónica; PNG rasterizado desde el mismo render; PDF **vectorial** insertando ese mismo SVG con `jspdf@4.2.1` + `svg2pdf.js@2.9.0` | ADR-007 |
| 8 | Archivos | Validación por firma de bytes + recodificación en canvas antes de dibujar; sin subida a red; SVG y GIF rechazados | ADR-008 |
| 9 | Rendimiento | Renderizador QR, PDF y librerías de exportación cargados por `import()` dinámico fuera del bundle inicial; presupuesto ≤ 250 kB gzip (NFR-006) | ADR-013 |
| 10 | Pruebas | Vitest 4 + Testing Library para dominio y componentes; Playwright reservado a ejecución humana/CI, nunca a agentes; matriz física de escaneo del PRD como puerta de salida | ADR-009 |
| 11 | Hosting | Artefacto estático (`out/`) en CDN; Vercel como opción primaria, Cloudflare Pages/Netlify como alternativas equivalentes; cabeceras de seguridad en el host | ADR-010 |
| 12 | Backend futuro | REST/JSON versionado `/v1` documentado con OpenAPI 3.1, errores RFC 9457 y cliente `fetch` tipado en el frontend; sin Server Actions como frontera | ADR-011 |
| 13 | Analítica y publicidad | Analítica sin cookies con lista cerrada de parámetros; AdSense cargado de forma diferida y condicionada, con slots de altura reservada y etiqueta «Publicidad» | ADR-012 |

### 2.3. Lo que la Fase 1 **no** contiene

- No hay API propia, ni Route Handlers, ni Server Actions, ni middleware.
- No hay base de datos, ORM, migraciones ni almacenamiento en la nube.
- No hay autenticación, sesiones, cuentas ni autorización.
- No hay envío del payload a la red, la analítica ni los logs (FR-035, NFR-010).
- No hay persistencia del payload en `localStorage`, `sessionStorage`, cookies ni IndexedDB (PRD 3.7).
- No hay SSR por petición, ISR, caché de datos remota ni componentes de servidor con efectos.
- No hay generación en servidor ni colas, workers de backend ni cron.

El diagrama 6.4 marca cada elemento futuro con línea discontinua y la etiqueta «Futuro». Ningún elemento futuro aparece como si estuviera implementado.

### 2.4. Riesgos arquitectónicos dominantes

| Riesgo | Consecuencia si se ignora | Mitigación estructural |
| --- | --- | --- |
| La librería QR no cubre todos los formatos y estilos exigidos | Bloqueo del MVP en el Hito 3 | Adaptador propio (`QrRenderer`) y prueba de capacidades antes de comprometerse; sustituible sin tocar el dominio (ADR-003) |
| Fuga del payload a terceros | Incumplimiento de FR-035/NFR-010 | El payload nunca sale de funciones puras y del renderizador local; los eventos usan listas cerradas de parámetros; revisión de red como criterio de aceptación |
| Deriva hacia un backend accidental en Next.js | Acoplamiento prematuro y deuda de migración | `output: 'export'` convierte Route Handlers y Server Actions en errores de build (ADR-001) |
| Scripts de terceros degradan CWV | Incumplimiento de NFR-001 a NFR-003 y NFR-014 | Carga diferida, altura reservada, componentes aislados con *error boundary* propio y presupuesto de JS (ADR-012, ADR-013) |
| El PDF se rasteriza y pierde calidad de impresión | Incumplimiento de FR-029 | PDF construido a partir del SVG vectorial con `svg2pdf.js`, no desde PNG (ADR-007) |

---

## 3. Contexto técnico y restricciones

### 3.1. Restricciones heredadas

| ID | Restricción | Origen | Implicación arquitectónica |
| --- | --- | --- | --- |
| C-01 | Next.js es el único framework de aplicación de la Fase 1 | Prompt de arquitectura, PRD 5.1 | No se introduce Vite, Remix, Astro, SvelteKit ni otro metaframework. React 19.3.1 es la capa de UI. |
| C-02 | No se implementa backend en la Fase 1 | PRD 5.1 | Sin Route Handlers, sin Server Actions, sin base de datos, sin servicios propios. |
| C-03 | El backend futuro será independiente de Next.js | Prompt de arquitectura | El contrato se define en HTTP/JSON/OpenAPI; ningún detalle de Next.js puede ser la única vía de integración. |
| C-04 | Generación y exportación íntegramente en el cliente | PRD 5.1, 8.1 | El servidor solo entrega estáticos. La codificación QR, la validación y los exportadores viven en el bundle de cliente. |
| C-05 | Sin persistencia del payload | PRD 3.7, 5.3, NFR-010 | Estado solo en memoria; prohibido `localStorage`/`sessionStorage`/cookies/IndexedDB para contenido QR. |
| C-06 | Sin cuenta, login ni historial | PRD 3.7, 3.13 | No hay rutas protegidas, ni *middleware* de sesión, ni flujos de autenticación. |
| C-07 | Design System existente como única fuente visual | PRD 9, AGENTS.md 7 | Se consumen tokens y componentes; no se crean colores, tipografías, radios ni sombras nuevos. |
| C-08 | Límites de payload fijados en el PRD | PRD 3.3 | Los esquemas de validación reproducen exactamente esos límites; no se relajan por comodidad técnica. |
| C-09 | ECC M por defecto, H con logotipo | PRD 3.4, FR-011, FR-019 | El nivel de corrección es una propiedad derivada del estado, no una opción libre del usuario. |
| C-10 | Exportaciones PNG 512/1024/2048 px y PDF 40/60/100 mm | PRD 3.4, VD-05, D-01 | Los presets son constantes del dominio de exportación, no valores arbitrarios de UI. En PDF, la medida es el ancho total del símbolo **incluida** la zona de silencio, sin deformación y centrado en A4 (D-01). |
| C-11 | Máximo dos slots publicitarios por página | PRD 3.12, FR-034 | Dos componentes de slot como máximo, con altura reservada y etiqueta visible. |
| C-12 | Stack ya instalado en `generarunqr-web/package.json` | Repositorio | Se reutiliza lo instalado (Next, React, zod, RHF, Tailwind 4, shadcn/base-ui, Vitest). Añadir dependencias exige justificación en ADR y aprobación. |

### 3.2. Trazabilidad PRD → arquitectura

| Requisito del PRD | Mecanismo técnico que lo satisface | Sección / ADR |
| --- | --- | --- |
| FR-001 a FR-010 (siete tipos y payloads) | Registro tipado de tipos QR + constructores puros de payload + esquemas zod por tipo | 8, ADR-004, ADR-005 |
| FR-003, FR-011, FR-012, FR-026 (validación, generación, regeneración, estados) | Esquemas zod compartidos, `useReducer` con máquina de estados de vista previa, *debounce* corto | 7, 8.6, ADR-005, ADR-006 |
| FR-013 a FR-023 (personalización y legibilidad) | Modelo `QrStyle` independiente del render; cálculo de contraste WCAG propio; ECC derivado | 8.4, 10.4, ADR-003, ADR-004 |
| FR-019, FR-020 (logotipo) | Validación por firma + dimensiones + recodificación en canvas + ECC H + límite de área | 5.6, 10.5, ADR-008 |
| FR-027 a FR-032 (exportaciones y paridad) | SVG canónico → PNG y PDF desde la misma fuente; prueba de paridad geométrica | 5.6, 8.7, ADR-007 |
| FR-033 (responsive) | Diseño mobile-first con Tailwind 4 y breakpoints 768/1280 del PRD; barra fija de descarga | 7.3 |
| FR-034 (publicidad) | `AdSlot` aislado, altura reservada, carga diferida, etiqueta textual | 5.8, ADR-012 |
| FR-035, NFR-010 (privacidad) | Payload solo en memoria; eventos con parámetros permitidos; sin logs de contenido | 10, 12 |
| FR-036 (SEO técnico) | Metadatos, canonical, sitemap y JSON-LD generados en build estático | 5.1, ADR-001 |
| FR-037 (analítica) | Adaptador de analítica tipado con seis eventos y parámetros cerrados | 5.8, ADR-012 |
| NFR-001 a NFR-006 (rendimiento) | Estático + isla de cliente + `import()` diferido + presupuesto de bundle | 11, ADR-013 |
| NFR-007, NFR-008 (compatibilidad y accesibilidad) | Componentes accesibles del Design System, pruebas axe y matriz de navegadores | 5.9, 11.5 |
| NFR-012 (disponibilidad) | CDN estática sin runtime propio | 5.10, ADR-010 |
| NFR-014 (publicidad) | Slots con `min-height` reservado y sin bloqueo del hilo crítico | 5.8, 11.4 |

### 3.3. Exclusiones técnicas explícitas

No se implementan en la Fase 1, aunque la arquitectura las admita sin rediseño: cuentas y sesiones, base de datos, almacenamiento de objetos, API propia, generación en servidor, QR dinámicos, historial local, internacionalización, *feature flag service*, observabilidad distribuida (trazas), CDN de imágenes remotas, *design system* alternativo, Radix UI, librería global de estado y E2E ejecutados por agentes.

### 3.4. Supuestos de partida

| ID | Supuesto | Validación necesaria |
| --- | --- | --- |
| S-01 | El dominio definitivo y el proveedor de hosting aún no están cerrados (PRD D-05) | Antes del lanzamiento (sección 13) |
| S-02 | El tráfico esperado es de un sitio de una sola página, bajo y con picos; no exige escalado horizontal propio | Revisar si el tráfico o el catálogo de páginas crece |
| S-03 | El presupuesto de 250 kB gzip (NFR-006) es alcanzable con Next.js 16 + React 19 + Tailwind + shadcn si se difiere QR/PDF | Medición en Fase 1 (sección 11) |
| S-04 | `qr-code-styling@1.9.2` cubre patrones, esquinas, logotipo y exportación SVG/PNG requeridos | Prueba de capacidades en Fase 2 (ADR-003) |
| S-05 | La zona de silencio en módulos puede expresarse como margen en píxeles usando el número de módulos del codificador | Prueba de medición en Fase 2 (8.5) |
| S-06 | Los seis eventos del PRD bastan para medir el embudo y cubren los KPI operativos | Revisión tras el lanzamiento |
| S-07 | La publicidad puede activarse después del lanzamiento sin afectar la funcionalidad | QA con bloqueador y con slot vacío (PRD 7.1) |

---

## 4. Principios de arquitectura

Los principios se aplican como reglas verificables, no como intenciones. Cada uno incluye el antipatrón que rechaza.

| ID | Principio | Implicación concreta en GenerarUnQR | Antipatrón rechazado |
| --- | --- | --- | --- |
| P-01 | Simplicidad primero | Un solo despliegue estático, un solo paquete de aplicación, un solo módulo de dominio QR | Capas ceremoniales, repositorios, casos de uso genéricos, inyección de dependencias |
| P-02 | Separación de responsabilidades | Dominio puro (payload, validación, contraste) separado de render (librería QR) y de UI (React) | Lógica de escape o de contraste dentro de componentes JSX |
| P-03 | Bajo acoplamiento | El dominio no importa `qr-code-styling`, React, Next ni el DOM; el render se accede por un adaptador | Importar la librería QR desde formularios o desde el componente de vista previa |
| P-04 | Alta cohesión | Todo lo del generador vive en `features/qr-generator/` con subcarpetas por responsabilidad | Carpetas globales `utils/`, `services/`, `helpers/` con contenido heterogéneo |
| P-05 | Seguridad por diseño | El payload es texto opaco; nunca se interpreta como HTML; validación de archivos por firma; sin `dangerouslySetInnerHTML` con datos de usuario | Renderizar SVG subido por el usuario, interpolar payload en el DOM, confiar en la extensión del archivo |
| P-06 | Privacidad por defecto | Sin red, sin almacenamiento y sin logs del contenido; la analítica recibe solo categorías | Enviar el payload como parámetro de evento «para depurar» |
| P-07 | Tipado como contrato | `strict: true`, sin `any`, uniones discriminadas, `z.infer` como fuente de tipos de formulario | Duplicar interfaces a mano junto a los esquemas de validación |
| P-08 | Rendimiento medible | Presupuesto de JS, carga diferida de renderizador y PDF, actualización de vista previa con *debounce* | Importar `jspdf` o `qr-code-styling` en el árbol del layout |
| P-09 | Accesibilidad no negociable | Estados con texto e icono, `aria-live`, foco gestionado, contraste WCAG, controles ≥ 44 px en táctil | Comunicar errores solo con color o con `title` |
| P-10 | Evolución incremental | El contrato futuro se define ahora; el código que lo consume se escribe cuando exista una necesidad real | Crear `ApiClient`, «capa de servicios» y *mocks* de backend sin consumidor |
| P-11 | Complejidad operativa mínima | Sin contenedores, sin servidor Node propio, sin base de datos, sin colas | Añadir Docker, Prisma o un BFF propio «por si acaso» |
| P-12 | Reutilización justificada | Se usan componentes de `components/ui/`, helpers de `lib/` y hooks de `hooks/` antes de crear equivalentes | Duplicar `cn`, un `useMobile` propio o un botón nuevo con estilos distintos |

**Regla de oro de la arquitectura:** una abstracción solo se introduce cuando resuelve un problema presente. Las dos abstracciones que sí se justifican hoy son el **adaptador de renderizado** (aísla una dependencia externa con riesgo de mantenimiento) y el **constructor de payload** (unifica siete formatos y es la puerta de la privacidad). El resto se mantiene directo.

---

## 5. Selección de tecnología y justificación

### 5.1. Aplicación Next.js

#### 5.1.1. Versión, router y configuración

| Aspecto | Decisión | Justificación |
| --- | --- | --- |
| Versión | **Next.js 16.5.1** (fijada en `package.json`, sin rango abierto) | Es el framework que ya usa el repositorio (C-01), con React 19.3.1. Cambiar de *major* durante la Fase 1 introduciría riesgo sin beneficio. |
| Router | **App Router** | Es el router por defecto de Next 16 y el que usan los documentos locales del proyecto. Pages Router solo se justificaría por código legado, que no existe (`app/` ya es la raíz). |
| Salida de build | **`output: 'export'`** (exportación estática) | La Fase 1 no tiene runtime de servidor: la generación es cliente (C-04) y no hay API (C-02). El build estático **impide por construcción** introducir Route Handlers dependientes de `Request`, Server Actions, cookies, ISR o `headers()`, que Next 16 rechaza en modo exportación. Es la garantía técnica de C-02/C-03. |
| Renderizado de la página | **Prerenderizado estático en build** de la única ruta `/` | SEO e indexabilidad (FR-036, PRD 5.4) con HTML completo desde el primer byte, sin SSR por petición. |
| Server vs Client Components | Server Components para layout, metadatos, contenido editorial y JSON-LD; **un** límite de cliente para el generador | Minimiza JavaScript enviado y mantiene el contenido rastreable sin hidratar la página entera. |
| Route Handlers | **Ninguno** | Sin responsabilidades de servidor. Con `output: 'export'` solo existirían `GET` forzados a estático, lo que añadiría superficie sin valor. |
| Server Actions | **Ninguna** | Serían la frontera específica de Next.js que C-03 prohíbe como única vía de integración. |
| Middleware / Proxy | **Ninguno** | No hay redirecciones, sesiones ni reescrituras que justifiquen runtime intermedio. |
| `next/image` | Solo para imágenes locales del sitio (si las hay), con `images.unoptimized: true` | La optimización de imágenes de Next requiere servidor y no está disponible en exportación estática. No hay imágenes remotas en el generador. |
| Turbopack | **Sí**, como bundler por defecto del proyecto; no se añade configuración de webpack personalizada | Velocidad de desarrollo y build sin configuración adicional. La versión y el modo exactos se confirman en F1 contra la configuración existente |

Consecuencias operativas de `output: 'export'` que la arquitectura asume de forma explícita:

1. No existe `next start`: el despliegue es el contenido de `out/` servido por un CDN.
2. `headers()`, `rewrites()`, `redirects()` y Middleware no aplican; **las cabeceras de seguridad las configura el host** (sección 10.7 y ADR-010).
3. No hay optimización de imágenes ni ISR; el contenido cambia solo al reconstruir y desplegar.
4. El build falla si alguien intenta usar una función incompatible, lo que funciona como prueba automática de la restricción C-02.

#### 5.1.2. Por qué no otras configuraciones

| Alternativa | Por qué se descarta |
| --- | --- |
| Next.js con SSR por petición y Route Handlers | No hay datos de servidor que renderizar; añade runtime, coste, superficie de ataque y una frontera Next-específica que contradice C-03. |
| Next.js con Server Actions para «futuro backend» | Acopla el contrato al framework, imposibilita reutilizarlo desde otro cliente y convierte una migración en una reescritura. |
| Astro / Vite + React SPA | Prohibido por C-01 y no aporta ventaja: Next ya resuelve SEO estático y estructura. |
| SPA pura con React Router | Peor SEO técnico (FR-036) y sin beneficio al no haber rutas autenticadas. |

#### 5.1.3. Límite de cliente (isla)

El generador se monta en un único Client Component de frontera (`QrGenerator`) que contiene selector, formulario, personalización, vista previa y descargas. El resto del árbol (encabezado, contenido SEO, FAQ, pie, slots publicitarios) permanece en Server Components o en componentes estáticos.

Regla: **solo el árbol interactivo se marca con `'use client'`**. Un archivo de dominio (payload, validación, contraste) **nunca** lleva `'use client'`: es TypeScript puro y debe poder ejecutarse en Node para las pruebas.

#### 5.1.4. SEO y rendimiento derivados del renderizado

- `metadata` exportado desde `app/layout.tsx` / `app/page.tsx` con title, description, canonical absoluto y Open Graph básico.
- `app/sitemap.ts` y `app/robots.ts` generados en build como recursos estáticos.
- Datos estructurados `WebApplication` (y `FAQPage` si la FAQ es visible) serializados con `JSON.stringify` desde un objeto tipado en un Server Component; **nunca** desde datos de usuario.
- Un solo `H1`; jerarquía `H2`/`H3` según PRD 5.4.
- Sin fuentes de terceros: `@fontsource-variable/inter` y `@fontsource-variable/jetbrains-mono` ya están instalados y se sirven localmente.

### 5.2. Lenguaje y seguridad de tipos

| Aspecto | Decisión |
| --- | --- |
| Lenguaje | **TypeScript 5.x** con `strict: true` (ya configurado en `generarunqr-web/tsconfig.json`) |
| Reglas adicionales | Prohibido `any` implícito o explícito, `as` sobre datos externos, `@ts-ignore` y `@ts-expect-error` sin justificación; `noUncheckedIndexedAccess` se evalúa en la Fase 1 y, si se activa, se documenta |
| Tipos de dominio | Uniones discriminadas por `type`; tipos de formulario inferidos con `z.infer` de los esquemas |
| Contratos entre capas | El dominio exporta tipos e interfaces; la UI **no** importa tipos de la librería QR ni de `jspdf` |
| Aritmética de color/módulos | Funciones puras con entradas validadas y salidas acotadas; sin `Math.random`, sin dependencia de la hora salvo el nombre de archivo |

**Límite infranqueable:** ningún tipo del dominio (`QrContent`, `QrStyle`, `QrExportRequest`) puede importar de `qr-code-styling`. El adaptador traduce del dominio a la librería, no al contrario (ADR-003, ADR-004).

### 5.3. Generación de QR

#### 5.3.1. Requisitos que debe cumplir la solución

Siete tipos con payloads definidos en el PRD 3.3; ECC M/H; color de primer plano y fondo; cuatro patrones de módulos; tres estilos de esquina; logotipo centrado ≤ 20 % del área; zona de silencio de 4 a 10 **módulos**; salida PNG de 512/1024/2048 px; SVG autónomo; PDF vectorial; 100 % local; tipos TypeScript; licencia permisiva.

#### 5.3.2. Alternativas evaluadas

| Criterio | `qr-code-styling@1.9.2` | `qrcode@1.5.4` (node-qrcode) | `qrcode-generator@1.4.4` | `react-qr-code` | API comercial (p. ej. QR Server) |
| --- | --- | --- | --- | --- | --- |
| ECC configurable (L/M/Q/H) | Sí | Sí | Sí | Sí (nivel) | Depende del proveedor |
| Color de módulos y fondo | Sí | Sí | No (solo matriz) | Sí (2 colores) | Limitado |
| Patrones de módulos | **Sí** (`rounded`, `dots`, `classy`, `classy-rounded`, `square`, `extra-rounded`) | No | No | No | Rara vez |
| Estilos de esquina | **Sí** (cuadrada, redondeada, circular y variantes) | No | No | No | Rara vez |
| Logotipo central | **Sí** (`image`, `imageOptions.imageSize`) | No | No | No | Algunos |
| Margen configurable | Sí (en px; hay que convertir a módulos) | Sí (en módulos) | No | Sí | Sí |
| Salida SVG | Sí (`getRawData('svg')`) | Sí (`toString`) | No | Sí (componente) | Sí |
| Salida raster en navegador | Sí (`canvas`, `getRawData('png')`) | Sí (canvas/data URL) | No | No | Sí |
| Tipos TypeScript incluidos | Sí (`lib/index.d.ts`) | Sí | Parciales | Sí | N/A |
| Generación local sin red | Sí | Sí | Sí | Sí | **No** (incumple FR-035) |
| Licencia | MIT | MIT | MIT | MIT | Comercial |
| Mantenimiento | Publicación 1.9.2 el 11/04/2025; repositorio con actividad posterior; 119 incidencias abiertas (verificado 14/12/2026) | Activo | Librería pequeña, estable | Activo | N/A |
| Adecuación al PRD | **Completa** | Parcial (sin estilos ni logo) | Solo matriz | Insuficiente | Inaceptable por privacidad |

#### 5.3.3. Decisión

**`qr-code-styling@1.9.2` como único renderizador**, encapsulado tras una interfaz propia (`QrRenderer`). Complementos:

- **`qrcode-generator`** (dependencia transitiva ya incluida por `qr-code-styling`) se usa **solo** para obtener el número de módulos/versión de un payload, dato necesario para convertir la zona de silencio de módulos a píxeles y para detectar desbordamiento de capacidad antes de renderizar.
- **`jspdf@4.2.1` + `svg2pdf.js@2.9.0`** para el PDF vectorial (5.6).
- El PNG se produce desde el mismo renderizador (`type: 'canvas'`), no desde una captura del DOM.

**Consecuencia importante (zona de silencio):** la librería expresa `margin` en píxeles, mientras que el PRD exige 4–10 **módulos**. El adaptador calcula:

```
moduleCount = módulos del payload (qrcode-generator)
marginPx    = round((modules * size) / (moduleCount + 2 * modules))
```

Con ese valor, el margen renderizado equivale al número de módulos solicitado. Esta conversión es parte del contrato del adaptador y se verifica con una prueba que mide la zona de silencio del SVG resultante (8.5). Es un **(supuesto)** hasta que la prueba exista.

#### 5.3.4. Riesgos asumidos y condiciones de revisión

| Riesgo | Mitigación | Condición para revisar |
| --- | --- | --- |
| Mantenimiento de un proyecto con un solo mantenedor principal | Adaptador aislado + pruebas de contrato del renderizador | Sin publicaciones ni correcciones relevantes durante 6 meses, o incidencia bloqueante sin respuesta |
| La librería no reproduce un patrón/esquina aprobado en la matriz de escaneo | Solo se habilitan los estilos que pasen la matriz (PRD 3.4.5) | Fallo de lectura reproducible en la matriz |
| Diferencias de rasterizado entre navegadores | Prueba de exportación por navegador y validación de apertura del archivo | Regresión en Safari/iOS (R-06) |

### 5.4. Validación de datos

| Criterio | `zod@4.6.7` | `valibot` | `yup` | Validación manual |
| --- | --- | --- | --- | --- |
| Ya instalado | **Sí** | No | No | — |
| Inferencia de tipos (`z.infer`) | Sí | Sí | Parcial | No |
| Integración con React Hook Form | Sí, vía `@hookform/resolvers` (instalado) | Sí | Sí | Manual |
| Mensajes localizados en español | Sí, por esquema y por campo | Sí | Sí | Sí |
| Validación de transformaciones (recorte, normalización) | Sí (`.trim()`, `.transform()`) | Sí | Sí | Sí |
| Coste en bundle | Moderado (~13 kB gzip estimado, a medir) | Menor | Mayor | Nulo |
| Curva de mantenimiento para el equipo | Baja (estándar de facto) | Media | Media | Alta a largo plazo |

**Decisión:** `zod@4.6.7` (ya presente) como **única** fuente de validación de forma. Reglas adicionales que no son de forma (capacidad real del QR, contraste, dimensiones del logo, tipo real de archivo) se implementan como funciones puras en el dominio, con sus propios tipos de error.

Estructura de tres capas de validación, en este orden:

1. **Forma y límites** (zod por tipo): obligatoriedad, longitudes, formatos, enums.
2. **Normalización semántica** (funciones puras): `https://` implícito, limpieza de separadores en teléfonos, percent-encoding, escape de WiFi/vCard, orden de campos.
3. **Capacidad y legibilidad** (funciones puras): módulos/versión del payload, desbordamiento de capacidad, contraste, área del logo.

La UI consume 1 y 2 para errores de campo; 3 produce errores de nivel de generación que se muestran en la región de estado y bloquean la descarga.

### 5.5. Estilos e integración con el Design System

| Aspecto | Decisión |
| --- | --- |
| Motor de estilos | **Tailwind CSS 4.3.3** (ya instalado) con los tokens de `app/globals.css` |
| Componentes base | **shadcn/ui (`base-nova`) sobre `@base-ui/react`** ya instalados; no se introduce Radix UI ni otra librería de primitivas (AGENTS.md 7) |
| Variantes | `class-variance-authority` + `cn` (ya instalados) |
| Consumo de tokens | Clases derivadas de los tokens existentes: `bg-background`, `text-foreground`, `border-border-subtle`, `text-heading-*`, `rounded-lg`, `shadow-elevation-2`, `ease-standard` |
| Prohibiciones | Colores arbitrarios (`bg-[#...]`), tamaños de texto inventados, radios o sombras nuevas, duplicar componentes de `components/ui/` |
| Componentes nuevos de UI | Solo los específicos del generador (`QrTypeSelector`, `ColorField`, `ContrastNotice`, `LogoUploader`, `PreviewPanel`, `DownloadBar`, `AdSlot`), compuestos a partir de los existentes |
| Estados visuales | Los del prototipo (`docs/prototype/`) y las variantes ya definidas del Design System; ningún estado depende solo del color |
| Iconografía | `lucide-react` (instalado) |

No se modifica `app/globals.css` para necesidades locales. Si un caso visual no está cubierto, se consulta antes de extender el sistema (AGENTS.md 7).

### 5.6. Archivos, exportaciones y gestión de memoria

#### 5.6.1. Cadena de representación (decisión clave)

```
payload (string) + QrStyle + ECC + marginModules
        │
        ▼
QrRenderer.renderSvg()  ───────────►  SVG canónico (string)
        │                                   │
        │                                   ├──► Vista previa (misma cadena, <img> con data URI)
        │                                   ├──► Descarga .svg (Blob)
        │                                   └──► PDF vectorial (jsPDF + svg2pdf)
        │
        └──► QrRenderer.renderPng(sizePx) ─► Descarga .png (Blob)
```

El SVG es la **representación canónica**: vista previa, SVG descargado y PDF derivan del mismo string, lo que satisface FR-032 sin comparaciones frágiles de píxeles. El PNG se rasteriza desde el mismo renderizador con el tamaño solicitado.

| Operación | Tecnología | Por qué en el cliente |
| --- | --- | --- |
| Vista previa | SVG generado en cliente, mostrado como `data:image/svg+xml` en un `<img>` | Actualización inmediata (≤ 200 ms), sin red, sin inyección de SVG en el DOM |
| PNG 512/1024/2048 | `getRawData('png')` del renderizador (canvas) | Rasterizado local determinista por tamaño; sin servidor |
| SVG | `getRawData('svg')` con logotipo embebido como `data:` URI | Archivo autónomo (FR-028), sin referencias externas |
| PDF 40/60/100 mm | `jspdf@4.2.1` (unidad `mm`) + `svg2pdf.js@2.9.0` | Vectorial real (FR-029); la medida es el ancho total del símbolo con zona de silencio, en A4 centrado y a escala 100 % (D-01); `svg2pdf.js@2.9.0` declara compatibilidad de *peer* con `jspdf` 2/3/4 (verificado 14/12/2026) |
| Logotipo | `File` → firma de bytes → `createImageBitmap`/`Image` → canvas → PNG `data:` URI | Recodifica y neutraliza metadatos o contenido inesperado (FR-019, NFR-009) |
| Descarga | `Blob` + `URL.createObjectURL` + `<a download>` con nombre normalizado | Comportamiento nativo del navegador, sin backend |

#### 5.6.2. Gestión de memoria y concurrencia

- Una sola exportación activa por vez; un nuevo clic cancela la anterior mediante un identificador de trabajo (`AbortController` para descargas en curso y comprobación de versión para renders).
- Los `ObjectURL` se revocan tras iniciar la descarga; los canvas temporales se liberan asignando dimensiones 0.
- La vista previa se renderiza a una resolución de presentación (p. ej. 512 px); la exportación usa el tamaño elegido. La paridad se define por geometría, colores y margen, no por resolución.
- Límites de entrada (logo ≤ 1 MB, ≤ 1024², payloads acotados) mantienen el uso de memoria predecible en móviles de gama media (NFR-004).

#### 5.6.3. Comportamiento de descarga por navegador

`URL.createObjectURL` + `<a download>` es el mecanismo base. En iOS Safari, la descarga de Blobs puede diferir según versión y contexto; se prevé un mensaje claro si el navegador no inicia la descarga y se valida en la matriz NFR-007. Esta es una **condición a verificar**, no una capacidad asumida.

### 5.7. Gestión de estado

Requisitos reales: siete borradores de formulario que sobreviven al cambio de tipo, estado de vista previa (`idle | incomplete | invalid | stale | ready | error`), estilo, logo, exportación en curso y errores. No hay estado de servidor, ni caché remota, ni estado compartido entre rutas.

| Alternativa | Veredicto |
| --- | --- |
| `useState` locales y *prop drilling* | Insuficiente: el estilo y el estado de vista previa se comparten entre formulario, panel y barra de descarga |
| **`useReducer` + contexto del feature** | **Seleccionado**: transiciones explícitas, estado serializable, fácil de probar sin DOM |
| `zustand` | Instalado, pero no hay necesidad de estado global fuera del árbol del generador; se evita una segunda fuente de verdad |
| `@tanstack/react-query` | Instalado, pero no hay estado remoto en la Fase 1; se reserva para el backend futuro (ADR-011) |
| XState | Sobredimensionado para seis estados y un puñado de acciones |

**Decisión:** `useReducer` con acciones tipadas + un `QrGeneratorProvider` que expone estado y despacho **solo** al subárbol del generador. React Hook Form gestiona el formulario activo; al cambiar de tipo se guarda `getValues()` en `drafts[type]` del reducer y se restaura con `reset(drafts[nextType])` (FR-001). El estilo y el logo viven en el reducer y son independientes del tipo.

### 5.8. Analítica y publicidad

#### 5.8.1. Analítica

| Criterio | Plausible | Umami (autoalojado) | Google Analytics 4 | Vercel Analytics |
| --- | --- | --- | --- | --- |
| Cookies por defecto | No | No | Sí | No (según configuración) |
| Consentimiento | Mínimo en la mayoría de jurisdicciones **(supuesto legal)** | Mínimo | Requerido | Bajo |
| Eventos personalizados con propiedades | Sí | Sí | Sí | Sí |
| Coste operativo | Nulo (SaaS) | Servidor propio (prohibido por C-02/P-11) | Nulo | Nulo |
| Integración con sitio estático | Script + `window.plausible` | Script | Script | SDK del proveedor de hosting |

**Decisión:** analítica **sin cookies** con adaptador propio (`lib/analytics.ts`) y **lista cerrada** de eventos y parámetros copiada del PRD 5.5. Plausible es la opción primaria; el adaptador permite cambiar de proveedor cambiando un solo archivo. La legalidad del consentimiento se valida con el responsable legal (VD-08) antes del lanzamiento; el código no carga scripts de personalización antes de la decisión.

Reglas del adaptador:

- Tipos: `AnalyticsEvent` es una unión discriminada; cada evento declara sus parámetros permitidos.
- Sin `any`, sin objetos libres, sin `user_id`, sin contenido del QR, sin nombre de archivo.
- Una emisión por acción válida; los errores de validación no emiten eventos (PRD 5.5).
- Si el script no cargó o está bloqueado, `track()` es un no-op silencioso (nunca lanza).

Eventos y parámetros permitidos (copia literal del PRD 5.5; cualquier parámetro nuevo exige revisión de privacidad):

| Evento | Parámetros permitidos | Prohibido explícitamente |
| --- | --- | --- |
| `qr_type_selected` | `qr_type`, `device_category` | Cualquier campo del formulario |
| `qr_generated` | `qr_type`, `device_category` | Payload, longitud del texto, URL |
| `qr_customized` | `customization_type`, `qr_type` | Valores de color, nombre o contenido del logo |
| `logo_uploaded` | `file_type`, `qr_type` | Nombre del archivo, dimensiones, contenido |
| `download_format_selected` | `format`, `qr_type` | Nombre del archivo |
| `qr_downloaded` | `format`, `qr_type`, `device_category` | Payload, tamaño del archivo |

#### 5.8.2. Publicidad

| Criterio | Google AdSense | Ezoic/Mediavine | Sin publicidad |
| --- | --- | --- | --- |
| Elegibilidad para un sitio nuevo | Sujeta a aprobación | Umbrales de tráfico habitualmente mayores | No aplica |
| Integración estática | Script + unidades | Scripts adicionales | — |
| Impacto en CWV | Gestionable con carga diferida y altura reservada | Mayor | Nulo |
| Modelo del PRD | **Opción prevista (VD-09)** | No previsto | Incumple el modelo de negocio |

**Decisión:** arquitectura preparada para **Google AdSense** como proveedor primario, con un componente `AdSlot` que:

1. Reserva altura con `min-height` por breakpoint (evita CLS, NFR-003/NFR-014).
2. Muestra la etiqueta textual «Publicidad» (FR-034).
3. Carga el script una sola vez, de forma diferida (tras interacción o `requestIdleCallback`), nunca en el camino crítico.
4. Se monta fuera de la tarjeta del generador y de la vista previa (PRD 3.12).
5. Si no carga, está bloqueado o no hay consentimiento, deja el espacio vacío y **no** altera el layout ni el generador.
6. Está envuelto en su propio *error boundary* para que un fallo de terceros no rompa la herramienta.

La publicidad es **opcional en tiempo de build** (`NEXT_PUBLIC_ADS_ENABLED`): el sitio funciona completo sin anuncios (PRD 5.6).

### 5.9. Pruebas

| Nivel | Herramienta | Qué cubre | Coste/valor |
| --- | --- | --- | --- |
| Unidad de dominio | **Vitest 4** (instalado) | Payloads de los 7 tipos (casos válidos, límites, escapes, emojis), normalización, contraste, capacidad, nombres de archivo | Muy alto: es donde vive la corrección funcional y de seguridad |
| Componentes | **Vitest + Testing Library + jsdom** (instalados) | Formularios, errores accesibles, estados de vista previa, selector de tipo, panel de personalización | Alto: cubre FR-001 a FR-026 sin navegador real |
| Integración de feature | Vitest + Testing Library | Flujo completo en jsdom con el renderizador real o un doble explícito | Alto para regresiones de estado |
| Accesibilidad | **axe-core** integrado en pruebas de componente (envoltorio propio o `vitest-axe` si se valida su mantenimiento) + auditoría manual | Roles, etiquetas, `aria-*`, contraste de texto | Alto; complementa, no sustituye, la auditoría manual (PRD 7.4) |
| Paridad de exportación | Vitest sobre las cadenas SVG y las dimensiones de PNG | Geometría, colores, margen, `viewBox`, ausencia de referencias externas | Alto: convierte FR-032 en una prueba automática |
| E2E | **Playwright** (configurado en CI, ejecutado por personas/CI; los agentes tienen prohibido lanzarlo, AGENTS.md 3) | Flujo real en Chromium/Firefox/WebKit, descargas, responsive | Medio en Fase 1; imprescindible para Safari/WebKit |
| Rendimiento | Lighthouse (móvil y escritorio) + informe de `next build` | LCP, INP, CLS, peso de JS | Medio; se ejecuta en hitos, no en cada commit |
| Escaneo físico | Matriz manual del PRD 7.2 (5 lectores × 3 dispositivos) | Legibilidad real de cada estilo | **Obligatorio**: ninguna prueba automática lo sustituye |

Objetivos de cobertura **(propuestos)**: ≥ 90 % de líneas en `features/qr-generator/domain/`; ≥ 70 % global. No se persigue cobertura de componentes puramente presentacionales.

**No se hacen en la Fase 1:** *snapshot testing* visual de píxeles (frágil y ruidoso), pruebas de carga (no hay servidor propio) y pruebas de contrato contra un backend inexistente.

### 5.10. Despliegue e infraestructura

| Criterio | **Vercel** | Cloudflare Pages | Netlify | S3 + CloudFront |
| --- | --- | --- | --- | --- |
| Despliegue de `out/` estático | Sí | Sí | Sí | Sí (manual/CI) |
| Previews por PR | Sí | Sí | Sí | No nativo |
| Cabeceras personalizadas | `vercel.json` | `public/_headers` | `_headers`/`netlify.toml` | Política de CloudFront |
| CDN y HTTPS gestionados | Sí | Sí | Sí | Sí (más configuración) |
| Complejidad operativa | Muy baja | Muy baja | Muy baja | Media/alta |
| Encaje con Next.js | Nativo | Bueno | Bueno | Manual |

**Decisión:** desplegar el artefacto estático en **Vercel** como opción primaria por su integración con Next.js, *previews* automáticos y gestión de variables de entorno; **Cloudflare Pages** y **Netlify** quedan como alternativas equivalentes si el dominio, el coste o la red publicitaria lo exigen. El artefacto (`out/`) es portable: cambiar de host no requiere cambios de código, solo replicar cabeceras y variables.

Pipeline: el ya documentado en `docs/CI-CD.md` (lint, `format:check`, `typecheck`, `test:run`, `build`) más la verificación del contenido de `out/` (sitemap, robots, canonical). No se introduce Docker, Kubernetes ni servidor propio (P-11).

### 5.11. Dependencias que se añaden en la Fase 1

| Dependencia | Versión | Propósito | Justificación / alternativa descartada |
| --- | --- | --- | --- |
| `qr-code-styling` | `1.9.2` (fijada) | Renderizado de QR con estilos y logotipo | Única opción local que cubre patrones, esquinas, logo y SVG/PNG (5.3) |
| `jspdf` | `4.2.1` | Documento PDF en el cliente | Estándar de facto, MIT, permite PDF vectorial con `svg2pdf.js` |
| `svg2pdf.js` | `2.9.0` | Insertar el SVG canónico en el PDF como vectores | Evita rasterizar; `pdf-lib@1.17.1` está sin publicación desde 2022 y no convierte SVG |
| `@sentry/browser` | Última estable al instalar | Reporte de errores del cliente | Se evita `@sentry/nextjs` para no acoplar el monitoreo al framework (ADR-011); versión exacta se fija al instalar |
| `qrcode-generator` | Transitiva de `qr-code-styling` | Número de módulos/versión para margen y capacidad | Ya presente; no se duplica con otra librería de codificación |

No se añaden librerías de estado, validación, fechas (`date-fns` ya está), iconos, formularios ni estilos: el stack instalado las cubre. Cualquier dependencia adicional requiere ADR y aprobación (C-12).

---

## 6. Arquitectura del sistema

### 6.1. Diagrama de contexto

Actores y sistemas externos, con la frontera de lo que se implementa en la Fase 1.

```mermaid
flowchart LR
  U(("Usuario<br/>escritorio / móvil"))
  LE["Lector de QR<br/>(cámara, app, webcam)"]

  subgraph GU["GenerarUnQR — Fase 1 (implementado)"]
    WEB["Aplicación web estática<br/>Next.js 16.5.1"]
  end

  CDN["Hosting estático + CDN<br/>(HTTPS, cabeceras)"]
  AN["Analítica sin cookies<br/>(eventos agregados)"]
  ADS["Red publicitaria<br/>(AdSense, condicional)"]
  ERR["Reporte de errores<br/>(Sentry)"]

  subgraph FUT["Futuro — NO implementado en Fase 1"]
    API["Backend independiente<br/>(stack propio, fuera de Next.js)"]
    IDP["Proveedor de identidad<br/>(OIDC)"]
  end

  U -->|"HTTPS: carga la página"| CDN
  CDN -->|"HTML, CSS, JS, recursos"| WEB
  WEB -->|"genera QR en el navegador<br/>sin enviar el payload"| U
  U -->|"QR impreso o en pantalla"| LE
  WEB -.->|"eventos permitidos, sin payload"| AN
  WEB -.->|"impresiones/clics, sin payload"| ADS
  WEB -.->|"errores sin datos personales"| ERR
  WEB -.->|"HTTP/JSON (contrato futuro)"| API
  API -.-> IDP

  classDef future fill:#fff,stroke:#888,stroke-width:1px,stroke-dasharray: 5 5,color:#555;
  class API,IDP future;
  class FUT future;
```

Lectura: el QR nunca viaja por la red. La única comunicación con terceros son recursos del sitio, eventos agregados, publicidad y reporte de errores, ninguno con contenido del QR (FR-035).

### 6.2. Arquitectura de componentes de la Fase 1

```mermaid
flowchart TB
  subgraph BUILD["Generado en build (salida estática)"]
    LAYOUT["Layout + metadatos + JSON-LD<br/>(Server Component)"]
    SEO["sitemap.xml / robots.txt"]
    CONTENT["Contenido SEO y FAQ<br/>(Server Component)"]
  end

  subgraph CLIENT["Navegador — isla de cliente"]
    BOUND["QrGenerator<br/>(límite 'use client')"]
    SEL["QrTypeSelector"]
    FORMS["Formularios por tipo<br/>(React Hook Form)"]
    STATE["generatorReducer<br/>(estado + borradores)"]
    STYLE["StylePanel<br/>+ LogoUploader"]
    PREV["PreviewPanel<br/>(SVG canónico)"]
    BAR["DownloadBar<br/>(PNG / SVG / PDF)"]
    STATUS["StatusRegion<br/>(aria-live)"]

    subgraph DOMAIN["Dominio QR (TypeScript puro, sin React)"]
      SCHEMAS["Esquemas zod por tipo"]
      PAYLOAD["Constructores de payload"]
      RULES["Contraste · capacidad · estilo"]
    end

    subgraph RENDER["Representación"]
      ADP["QrRenderer<br/>(interfaz)"]
      QRCS["Adaptador qr-code-styling<br/>(carga diferida)"]
      EXP["Exportadores<br/>SVG · PNG · PDF"]
    end

    ANA["Adaptador de analítica<br/>(lista cerrada de eventos)"]
    ADS["AdSlot ×2<br/>(aislado, diferido)"]
  end

  subgraph HOST["Infraestructura (Fase 1)"]
    CDN2["CDN / hosting estático"]
    MON["Sentry (errores)"]
    ANA3["Proveedor de analítica"]
    ADS3["Red publicitaria"]
  end

  LAYOUT --> CONTENT
  LAYOUT --> BOUND
  BOUND --> SEL --> FORMS
  FORMS -->|"valida y normaliza"| SCHEMAS
  SCHEMAS --> PAYLOAD
  PAYLOAD --> RULES
  FORMS --> STATE
  STYLE --> STATE
  STATE --> PREV
  RULES --> STATE
  STATE --> ADP
  ADP --> QRCS
  ADP --> EXP
  PREV --> ADP
  BAR --> EXP
  STATE --> STATUS
  FORMS --> ANA
  BAR --> ANA
  ANA -.-> ANA3
  ADS -.-> ADS3
  CDN2 --> LAYOUT
  BOUND -.->|"error boundary"| MON

  classDef future fill:#fff,stroke:#888,stroke-dasharray: 5 5,color:#555;
```

Nota: no hay componentes futuros en este diagrama porque la arquitectura de la Fase 1 debe ser autosuficiente. Lo futuro se representa en 6.5.

### 6.3. Responsabilidades por componente

| Componente | Responsabilidad | No hace |
| --- | --- | --- |
| `app/layout.tsx`, `app/page.tsx` | Estructura de página, metadatos, canonical, JSON-LD, montaje de la isla | No conoce reglas de QR ni estado del formulario |
| `QrGenerator` (isla) | Componer selector, formulario, panel de estilo, vista previa y descargas; proveer el contexto del feature | No implementa validación ni renderizado |
| `QrTypeSelector` | Cambio de tipo, conservación de borradores, identificación con texto e icono (FR-001) | No valida datos |
| Formularios por tipo | Campos, etiquetas, ayudas, teclados, errores junto al campo (FR-002, FR-003) | No construyen payloads: solo invocan el dominio |
| `generatorReducer` | Estado único: tipo activo, borradores, estilo, logo, estado de vista previa, exportación | No accede a red ni a almacenamiento |
| Dominio (esquemas, payloads, reglas) | Validar, normalizar, serializar, calcular contraste/capacidad/margen | No importa React, DOM, Next ni la librería QR |
| `QrRenderer` (interfaz) | Convertir payload + estilo a SVG/PNG | No conoce formularios ni textos de UI |
| Adaptador `qr-code-styling` | Traducir el modelo de estilo a opciones de la librería; calcular margen en px | No decide reglas de negocio (ECC, contraste, límites) |
| Exportadores | Producir Blob SVG/PNG/PDF con nombre normalizado | No validan datos de entrada |
| `PreviewPanel` | Mostrar el SVG canónico y el aviso de desactualización | No genera un QR distinto al exportable |
| `DownloadBar` | Formato, tamaño, descarga, confirmación accesible | No permite descargar con contraste bloqueado |
| `StatusRegion` | Anunciar generación, error y éxito con `aria-live` | No sustituye a los errores de campo |
| `AdSlot` | Reservar espacio, etiquetar, cargar de forma diferida y degradar | No bloquea ni cubre el generador |
| `lib/analytics` | Emitir los seis eventos tipados sin payload | No recibe texto, URLs, credenciales ni archivos |
| `lib/config` | Exponer configuración pública validada en build | No contiene secretos |

### 6.4. Flujo de datos de generación de QR

```mermaid
sequenceDiagram
  autonumber
  actor U as Usuario
  participant F as Formulario (RHF + zod)
  participant D as Dominio (payload + reglas)
  participant S as generatorReducer
  participant R as QrRenderer
  participant P as PreviewPanel
  participant X as Exportadores
  participant B as Navegador (descarga)

  U->>F: introduce datos del tipo activo
  F->>F: valida al salir del campo
  alt datos inválidos
    F-->>U: error junto al campo + aria-describedby
    S->>P: marca la vista previa como "desactualizada"
  else datos válidos
    F->>D: normaliza y construye payload
    D->>D: comprueba capacidad (módulos/versión)
    alt capacidad excedida
      D-->>U: error específico (reducir contenido o quitar logo)
    else payload admisible
      D-->>S: QrContent { type, payload }
      S->>R: payload + QrStyle + ECC + margen
      R-->>S: SVG canónico
      S->>P: actualiza (≤ 200 ms)
      S-->>U: estado "listo" anunciado por aria-live
    end
  end

  U->>X: elige formato y tamaño
  X->>R: solicita PNG al tamaño o reutiliza el SVG
  R-->>X: Blob PNG / string SVG
  X->>X: PDF vectorial desde el SVG (si aplica)
  X->>B: descarga con nombre generarunqr-tipo-aaaammdd-hhmm.ext
  B-->>U: confirmación accesible o error con reintento
```

Puntos de control del flujo:

- El payload existe **solo** como variable en memoria del navegador; no se serializa a almacenamiento ni a red.
- La validación ocurre antes de cualquier render; un payload inválido nunca llega al renderizador.
- La vista previa y la exportación comparten el SVG canónico (FR-032).
- El estado «desactualizado» es explícito: un QR anterior no se presenta como vigente (FR-012, US-011).

### 6.5. Integración futura con el backend independiente

Todos los elementos de este diagrama, salvo el frontend, están **en línea discontinua** porque **no existen en la Fase 1**.

```mermaid
flowchart LR
  subgraph NOW["Fase 1 (implementado)"]
    WEB2["Frontend Next.js<br/>(estático)"]
    DOM2["Dominio QR<br/>validación y payload"]
    CFG["lib/config<br/>API_BASE_URL opcional"]
  end

  subgraph FUT2["Futuro (no implementado)"]
    CLIENT["Cliente HTTP tipado<br/>fetch + zod + errores RFC 9457"]
    GW["API backend independiente<br/>/v1 (stack propio)"]
    IDP2["Proveedor OIDC<br/>(PKCE)"]
    DB[("Base de datos")]
    OBJ[("Almacenamiento de objetos")]
    OBS["Observabilidad del backend"]
  end

  WEB2 --> DOM2
  WEB2 --> CFG
  CFG -.->|"base URL"| CLIENT
  CLIENT -.->|"HTTPS/JSON + cookies HttpOnly"| GW
  GW -.->|"Authorization Code + PKCE"| IDP2
  GW -.-> DB
  GW -.-> OBJ
  GW -.-> OBS
  DOM2 -. "permanece en el cliente<br/>(generación estática)" .-> GW

  classDef future fill:#fff,stroke:#888,stroke-dasharray: 5 5,color:#555;
  class CLIENT,GW,IDP2,DB,OBJ,OBS future;
  class FUT2 future;
```

Contrato de la frontera (detalle en la sección 9):

- El frontend consume **HTTP/JSON** con un cliente tipado; jamás importa código del backend ni comparte tipos generados a mano.
- Las operaciones que hoy son locales (validar, codificar, exportar) **no** se trasladan al backend sin una razón funcional o de seguridad documentada.
- La generación de QR estáticos permanece en el cliente: moverla al servidor violaría la privacidad por defecto (P-06) sin aportar nada.

### 6.6. Fronteras de error y de configuración

| Frontera | Alcance | Comportamiento |
| --- | --- | --- |
| Error de campo | Un control del formulario | Mensaje junto al campo, `aria-describedby`, foco al primer error al enviar (FR-003) |
| Error de generación | Payload o estilo | Bloquea la vista previa vigente, conserva datos y configuración, permite corregir (FR-026) |
| Error de exportación | Un formato | Mensaje con reintento; no borra el QR ni reinicia el estilo (FR-031) |
| *Error boundary* del generador | Isla completa | Mantiene la página navegable y ofrece recargar el generador |
| *Error boundary* de publicidad | `AdSlot` | Un fallo de terceros no afecta al generador ni al layout |
| *Error boundary* de ruta | Página | Página de error estática, sin datos del usuario |
| Configuración | Build | Zod valida `NEXT_PUBLIC_*` en build; un valor inválido detiene el build, no falla en producción |

---

## 7. Arquitectura de la aplicación y organización del código

### 7.1. Enfoque elegido: monolito modular orientado a feature, con núcleo de dominio puro

| Alternativa | Evaluación |
| --- | --- |
| Organización por tipo de archivo (`components/`, `services/`, `utils/`) | Se degrada rápido: el generador termina repartido en cuatro carpetas y las fronteras se diluyen |
| Arquitectura por capas estricta (`domain/application/infrastructure/presentation` en la raíz) | Correcta para un backend grande; aquí crea cuatro carpetas para una sola funcionalidad y no aporta |
| **Feature module + dominio puro** | **Seleccionada**: una funcionalidad, un módulo; el núcleo sin dependencias; el resto compartido por el proyecto |
| Micro-frontends / paquetes por dominio | Complejidad de build, versionado y despliegue sin necesidad (P-01, P-11) |

El producto tiene **una** funcionalidad de negocio (generar y exportar QR) y varios elementos transversales (layout, SEO, publicidad, analítica). Por eso: un módulo de feature cohesionado, un núcleo de dominio puro y un puñado de módulos compartidos.

### 7.2. Estructura propuesta

```
generarunqr-web/
├── app/                              # Solo rutas, metadatos y composición de página
│   ├── layout.tsx                    # Metadatos globales, fuentes, tokens
│   ├── page.tsx                       # Server Component: SEO, FAQ, monta la isla
│   ├── globals.css                    # Design System (no se modifica por necesidades locales)
│   ├── sitemap.ts                     # Generado en build
│   └── robots.ts                      # Generado en build
├── components/
│   ├── ui/                            # shadcn/ui (base-nova + @base-ui/react) — existente
│   ├── layout/                        # Header, Footer, SectionHeading (Server)
│   └── ads/
│       └── ad-slot.tsx                # Slot aislado, diferido, con altura reservada
├── features/
│   └── qr-generator/
│       ├── index.ts                   # Única API pública del feature para `app/`
│       ├── domain/                    # TypeScript puro: sin React, DOM, Next ni librería QR
│       │   ├── types.ts               # QrType, QrContent, QrStyle, PreviewState, errores
│       │   ├── qr-types.ts            # Registro de los 7 tipos (etiqueta, icono, esquema, constructor)
│       │   ├── payload/
│       │   │   ├── url.ts  wifi.ts  whatsapp.ts  phone.ts
│       │   │   ├── text.ts  email.ts  vcard.ts
│       │   │   └── index.ts
│       │   ├── schemas/               # Esquemas zod por tipo + tipos inferidos
│       │   ├── style.ts               # Valores por defecto, presets, patrones, esquinas
│       │   ├── contrast.ts            # Luminancia relativa y ratio WCAG
│       │   ├── capacity.ts            # Módulos/versión y desbordamiento
│       │   ├── logotype.ts            # Reglas de tipo, tamaño y área del logo
│       │   ├── filename.ts            # generarunqr-<tipo>-<aaaammdd-hhmm>.<ext>
│       │   └── errors.ts              # Uniones de error del dominio
│       ├── render/
│       │   ├── renderer.ts            # Interfaz QrRenderer + tipos de opciones
│       │   ├── qr-code-styling-renderer.ts
│       │   └── margin.ts              # módulos → píxeles
│       ├── export/
│       │   ├── svg.ts  png.ts  pdf.ts
│       │   └── download.ts            # Blob, ObjectURL, <a download>, revocación
│       ├── state/
│       │   ├── generator-reducer.ts   # Estado + acciones tipadas + borradores
│       │   └── generator-context.tsx  # Provider y hooks de consumo
│       ├── components/
│       │   ├── qr-generator.tsx       # Límite 'use client'
│       │   ├── qr-type-selector.tsx
│       │   ├── forms/                 # Un formulario por tipo
│       │   ├── style-panel.tsx
│       │   ├── logo-uploader.tsx
│       │   ├── preview-panel.tsx
│       │   ├── download-bar.tsx
│       │   └── status-region.tsx
│       └── analytics.ts               # Eventos del feature, tipados
├── hooks/                             # Hooks transversales existentes y nuevos justificados
├── lib/
│   ├── config.ts                      # Configuración pública validada en build
│   ├── analytics/                     # Adaptador de proveedor + tipos de eventos
│   ├── errors.ts                      # Normalización de errores para UI y reporte
│   ├── utils.ts                       # `cn` (existente, reutilizar)
│   └── highlighter.tsx                # Existente; no se toca
└── public/                            # Estáticos; `_headers` si el host lo requiere
```

Criterios de la estructura:

- **Una sola carpeta para el dominio del producto**; no se crea `lib/qr/` paralelo.
- **`domain/` no importa nada de React, Next, DOM ni `qr-code-styling`.** Es el contrato que hace testeable la corrección funcional y protege la privacidad.
- **`render/` es el único lugar que conoce la librería QR.**
- **`export/` es el único lugar que conoce `jspdf` y `svg2pdf.js`.**
- **`app/` no contiene lógica de negocio**; solo composición, metadatos y contenido.
- No se crean carpetas vacías «para el futuro» (ni `services/`, ni `api/`, ni `store/`).

### 7.3. Reglas de dependencia (verificables en revisión)

| Desde ↓ / Hacia → | `app/` | `components/ui` | `features/qr-generator` | `lib/` | `domain/` | `render/` | `export/` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `app/` | — | Sí | Sí (solo `index.ts`) | Sí | No | No | No |
| `components/ui` | No | — | No | Sí (`cn`) | No | No | No |
| `qr-generator` (UI/state) | No | Sí | — | Sí | Sí | Sí (solo vía interfaz) | Sí (solo vía funciones) |
| `domain/` | No | No | No | Solo utilidades puras | — | **No** | **No** |
| `render/` | No | No | No | Sí | Sí (tipos) | — | No |
| `export/` | No | No | No | Sí | Sí (tipos) | Sí (interfaz) | — |
| `lib/` | No | No | No | — | No | No | No |

Reglas adicionales:

1. Prohibido el ciclo entre `features/*` y `components/*`; lo compartido sube a `components/` o `lib/`.
2. Un componente de `features/*/components` no importa de otro feature. Solo existe un feature en la Fase 1; la regla previene el enredo futuro.
3. `domain/index.ts` no reexporta nada de `render/` ni de `export/`.
4. Ningún archivo de `domain/` incluye `'use client'`: debe poder importarse en Vitest sin DOM.
5. Los *helpers* transversales se buscan antes de crearse (AGENTS.md 6): `cn`, `useIsMobile`, `date-fns`, `format` existentes.

### 7.4. Dónde va cada cosa nueva

| Necesidad | Ubicación correcta | Ubicación incorrecta |
| --- | --- | --- |
| Regla de escape de vCard | `domain/payload/vcard.ts` | Componente `vcard-form.tsx` |
| Cálculo de contraste | `domain/contrast.ts` | `style-panel.tsx` |
| Llamada a la librería QR | `render/qr-code-styling-renderer.ts` | `preview-panel.tsx` |
| Creación del PDF | `export/pdf.ts` | `download-bar.tsx` |
| Texto de un error de validación | `domain/schemas/*` o `domain/errors.ts` | Constante suelta en la página |
| Evento `qr_generated` | `features/qr-generator/analytics.ts` | `window.plausible()` disperso en componentes |
| Slot publicitario | `components/ads/ad-slot.tsx` | Dentro de `preview-panel.tsx` |
| Variable de entorno pública | `lib/config.ts` | `process.env` disperso |

### 7.5. Responsive y accesibilidad en la organización

- Los breakpoints del PRD (768 px y 1280 px) se aplican con utilidades de Tailwind; no se crean breakpoints nuevos.
- La barra fija de descarga en móvil (FR-033) es un componente de `features/qr-generator/components/download-bar.tsx` con su propia variante, no un duplicado de botones.
- Los estados anunciados (`aria-live`) viven en `status-region.tsx`; los errores de campo viven en el formulario correspondiente con `aria-describedby` y `aria-invalid`.
- El orden de foco sigue el orden DOM: selector → formulario → personalización → vista previa → descarga.

---

## 8. Dominio QR y modelo de datos

### 8.1. Por qué un dominio propio

El PRD exige siete payloads distintos, reglas de escape por especificación, límites de capacidad, contraste y márgenes en módulos. Si estas reglas viven en componentes React, se vuelven difíciles de probar y fáciles de romper al cambiar la UI. El dominio es **TypeScript puro**: sin React, sin DOM, sin Next y sin la librería de renderizado. Eso permite probar la corrección funcional (que es también la corrección de privacidad) con Vitest en Node.

Única excepción documentada: `domain/capacity.ts` puede importar el codificador puro `qrcode-generator` para conocer versión y número de módulos. Es una función determinista, sin DOM, y evita duplicar la lógica de capacidad. El renderizador (`qr-code-styling`) **no** se importa nunca desde el dominio.

### 8.2. Tipos fundamentales

```ts
// domain/types.ts
export type QrType =
  | 'url'
  | 'wifi'
  | 'whatsapp'
  | 'phone'
  | 'text'
  | 'email'
  | 'vcard';

/** Contenido listo para codificar. `payload` es texto opaco: nunca HTML. */
export type QrContent = {
  readonly type: QrType;
  readonly payload: string;
};

export type ErrorCorrectionLevel = 'M' | 'H';

export type HexColor = `#${string}`; // validado en runtime con /^#[0-9a-fA-F]{6}$/

export type ModulePattern = 'square' | 'rounded' | 'dots' | 'smooth';
export type CornerStyle = 'square' | 'rounded' | 'circle';
export type MarginModules = 4 | 5 | 6 | 7 | 8 | 9 | 10;
```

`QrContent` no contiene los campos del formulario. Esto es deliberado: la UI puede cambiar los campos sin tocar el renderizador, y el renderizador no puede filtrar datos del formulario a terceros porque no los recibe.

### 8.3. Entradas por tipo (unión discriminada)

```ts
// domain/types.ts (continuación)
export type UrlInput = {
  type: 'url';
  url: string;                 // normalizada según D-04: se conserva http/https o se antepone https://
};

export type WifiSecurity = 'WPA' | 'WEP' | 'OPEN';

export type WifiInput = {
  type: 'wifi';
  ssid: string;                // 1–32 bytes
  security: WifiSecurity;
  password: string;            // obligatoria en WPA/WEP; vacía en OPEN
  hidden: boolean;
};

export type WhatsappInput = {
  type: 'whatsapp';
  phone: string;               // 7–15 dígitos, sin + ni separadores tras normalizar
  message: string;             // '' si no se informa
};

export type PhoneInput = {
  type: 'phone';
  phone: string;               // 7–15 dígitos
};

export type TextInput = {
  type: 'text';
  text: string;                // 1–1000 caracteres, no solo espacios
};

export type EmailInput = {
  type: 'email';
  to: string;                  // ≤ 254 caracteres
  subject: string;             // '' o ≤ 100
  body: string;                // '' o ≤ 500
};

export type VcardInput = {
  type: 'vcard';
  firstName: string;           // obligatorio, 1–100
  lastName: string;
  phone: string;
  email: string;
  organization: string;
  jobTitle: string;
  website: string;
  address: string;             // cada campo libre ≤ 200
};

export type QrInput =
  | UrlInput
  | WifiInput
  | WhatsappInput
  | PhoneInput
  | TextInput
  | EmailInput
  | VcardInput;
```

Cada tipo declara **solo** los campos del PRD 3.3. No se añaden campos «útiles» no aprobados (por ejemplo, `note`, `latitude`, `label`) porque cambiarían el alcance del producto.

### 8.4. Estilo y logotipo

```ts
// domain/types.ts (continuación)
export type LogoKind = 'png' | 'jpeg' | 'webp';

export type LogoAsset = {
  readonly kind: LogoKind;
  readonly width: number;      // ≤ 1024
  readonly height: number;     // ≤ 1024
  readonly bytes: number;      // ≤ 1 MB (1 048 576 bytes)
  readonly dataUrl: string;    // image/png recodificado en canvas; solo en memoria
};

export type QrStyle = {
  foreground: HexColor;
  background: HexColor;
  pattern: ModulePattern;
  corner: CornerStyle;
  marginModules: MarginModules;
  logo: LogoAsset | null;
  /** Identifica el preset aplicado; null si los colores son manuales. */
  presetId: PresetId | null;
};

export type PresetId = 'classic' | 'inverted-safe' | 'brand-blue' | 'brand-green' | 'warm' | 'mono';
```

Nota: los identificadores de preset son nombres de dominio; los **valores de color** de cada preset se toman del Design System y del prototipo aprobados, y cada combinación debe pasar la matriz de escaneo antes de habilitarse. Este documento no define colores nuevos.

Regla derivada (no configurable por el usuario):

```ts
export const errorCorrectionFor = (style: QrStyle): ErrorCorrectionLevel =>
  style.logo ? 'H' : 'M';
```

El usuario no elige ECC: con logotipo es H, sin logotipo es M (FR-011, FR-019, PRD 3.4). Un control de ECC en la UI sería una funcionalidad no aprobada y una fuente de QR ilegibles.

### 8.5. Estilo, patrones y zona de silencio

| Concepto del dominio | Valor | Correspondencia con el PRD |
| --- | --- | --- |
| `pattern: 'square'` | Módulos cuadrados | Patrón por defecto (PRD 3.4) |
| `pattern: 'rounded'` | Módulos redondeados | «Redondeado» |
| `pattern: 'dots'` | Módulos circulares | «Puntos» |
| `pattern: 'smooth'` | Módulos suaves | «Suave» |
| `corner: 'square'` | Marcadores cuadrados | Por defecto |
| `corner: 'rounded'` | Marcadores redondeados | «Redondeado» |
| `corner: 'circle'` | Marcadores circulares | «Circular» |
| `marginModules: 4..10` | Zona de silencio | 4 por defecto, nunca inferior a 4 (ISO/IEC 18004) |

La traducción a la librería es responsabilidad del adaptador: `square → 'square'`, `rounded → 'extra-rounded'|'rounded'`, `dots → 'dots'`, `smooth → 'classy-rounded'`, etc. La equivalencia exacta se fija en la Fase 2 tras la prueba de escaneo, y solo se habilitan los estilos aprobados (PRD 3.4.5). El dominio no conoce esos nombres de la librería.

**Cálculo del margen:** la librería recibe píxeles; el dominio razona en módulos. El adaptador aplica `marginPx = round((modules * size) / (moduleCount + 2 * modules))`, de modo que el SVG final contiene exactamente `modules` módulos de zona de silencio. Se verifica midiendo el área vacía del SVG (sección 5.3.3 y ADR-003).

### 8.6. Máquina de estados de la vista previa

```ts
// domain/types.ts (continuación)
export type FieldError = { field: string; code: string; message: string };

export type DomainError =
  | { code: 'CAPACITY_EXCEEDED'; message: string }
  | { code: 'PAYLOAD_NOT_ENCODABLE'; message: string }
  | { code: 'LOGO_INVALID'; message: string }
  | { code: 'LOGO_TOO_LARGE'; message: string }
  | { code: 'EXPORT_FAILED'; message: string }
  | { code: 'RENDER_FAILED'; message: string };

export type PreviewState =
  | { status: 'idle' }
  | { status: 'incomplete'; missing: string[] }
  | { status: 'invalid'; errors: FieldError[] }
  | { status: 'stale'; lastValid: QrContent }
  | { status: 'ready'; content: QrContent; svg: string; generatedAt: number }
  | { status: 'error'; error: DomainError };
```

| Transición | Disparador | Efecto en la UI |
| --- | --- | --- |
| `idle → incomplete` | El usuario empieza a escribir | Mensaje de campos faltantes; sin QR de ejemplo (FR-025) |
| `incomplete/invalid → ready` | Datos válidos y render correcto | Vista previa vigente, acciones habilitadas |
| `ready → stale` | Los datos pasan a ser inválidos | El QR anterior se marca «desactualizado», no descargable como vigente (FR-012, US-011) |
| `ready → error` | Capacidad excedida, render fallido | Mensaje específico con acción correctiva (FR-026) |
| `error → ready` | Corrección válida | Se restaura la vista previa sin perder estilo (FR-031) |
| `* → idle` | Recarga de página | Se descarta todo (sin persistencia, PRD 3.7) |

Esta máquina es la única fuente del estado mostrado: no se deduce de booleanos dispersos (`isLoading`, `hasError`, `isDirty`), lo que evita combinaciones imposibles como «error con vista previa vigente».

### 8.7. Exportación

```ts
// domain/types.ts (continuación)
export type ExportFormat = 'png' | 'svg' | 'pdf';

export type PngSizePx = 512 | 1024 | 2048;
/** Ancho total del símbolo incluida la zona de silencio; se dibuja cuadrado y centrado en A4. */
export type PdfSizeMm = 40 | 60 | 100;

export type ExportRequest =
  | { format: 'png'; sizePx: PngSizePx; content: QrContent; style: QrStyle }
  | { format: 'svg'; content: QrContent; style: QrStyle }
  | { format: 'pdf'; sizeMm: PdfSizeMm; content: QrContent; style: QrStyle };

export type ExportResult = {
  readonly blob: Blob;
  readonly filename: string;   // generarunqr-<tipo>-<aaaammdd-hhmm>.<ext>
  readonly format: ExportFormat;
};
```

Reglas:

- El nombre de archivo se genera en `domain/filename.ts` con `date-fns` (`yyyyMMdd-HHmm`), en minúsculas y sin datos del usuario (FR-030).
- La descarga solo se permite si el contraste supera el umbral de bloqueo (FR-016).
- Una exportación no modifica el estado del QR ni el estilo.
- `ExportResult` no contiene rutas ni URLs: solo un `Blob` y un nombre, para que el mecanismo de descarga sea reemplazable.

#### 8.7.1. Reglas del PDF físico (D-01)

El PDF no es una captura de la vista previa: se compone para impresión. Reglas cerradas:

| Regla | Valor |
| --- | --- |
| Tamaños disponibles | 40, 60 y 100 mm |
| Qué mide el tamaño | El **ancho total del símbolo**, matriz + zona de silencio incluidas |
| Zona de silencio | Mínimo 4 módulos por cada lado (ISO/IEC 18004), contada dentro del tamaño elegido |
| Proporción | Cuadrada; módulos cuadrados; sin escalado no uniforme |
| Página | A4 (210 × 297 mm), vertical |
| Posición | Centrado horizontal y verticalmente en la página |
| Escala de impresión | Tamaño real (100 %); el PDF no induce ajuste automático ni «ajustar a página» |
| Contraste | Se aplica la misma validación de contraste que la vista previa; no se exporta un PDF que estaría bloqueado en pantalla |

Consecuencia de implementación: antes de componer el PDF se calcula el ancho de módulo como `sizeMm / (moduleCount + 2 · marginModules)`; si ese ancho no permite imprimir con legibilidad en el tamaño elegido, el dominio lo reporta como advertencia de exportación, nunca recorta la zona de silencio para «ganar» tamaño.

Interfaz del adaptador (vive en `render/renderer.ts`; el dominio solo conoce estos tipos):

```ts
export type QrRenderOptions = {
  readonly content: QrContent;
  readonly style: QrStyle;
  readonly errorCorrection: ErrorCorrectionLevel;
  readonly targetSizePx: number;   // presentación o exportación
};

export type QrMetrics = {
  readonly moduleCount: number;
  readonly version: number;        // 1..40
  readonly marginPx: number;       // zona de silencio ya convertida desde módulos
};

export interface QrRenderer {
  measure(content: QrContent, errorCorrection: ErrorCorrectionLevel): QrMetrics;
  renderSvg(options: QrRenderOptions): Promise<string>;
  renderPng(options: QrRenderOptions): Promise<Blob>;
}
```

`measure()` permite comprobar capacidad y margen **antes** de renderizar; devuelve un error de dominio (`CAPACITY_EXCEEDED`) si el payload no cabe en la versión 40.

### 8.8. Formatos de payload (referencia, no duplicación del PRD)

| Tipo | Formato generado | Reglas clave |
| --- | --- | --- |
| URL | `https://host/ruta?query` | Conserva `http://`/`https://`; antepone `https://` si no hay esquema; no altera ruta, parámetros ni fragmento; rechaza `javascript:`, `data:`, `file:`, `ftp:`; ≤ 2048 caracteres (D-04) |
| WiFi | `WIFI:T:<WPA\|WEP\|nopass>;S:<ssid>;P:<password>;H:<true\|false>;;` | `WPA`/`WPA2`/`WPA3` se emiten como `T:WPA`; `WEP` como `T:WEP`; `OPEN` como `T:nopass` y sin `P:`; escape de `\ ; , : "` en SSID y contraseña; SSID 1–32 bytes; contraseña obligatoria salvo en `OPEN` (D-03) |
| WhatsApp | `https://wa.me/<dígitos>?text=<percent-encoded>` | 7–15 dígitos; sin `text` si el mensaje está vacío; mensaje ≤ 500 |
| Teléfono | `tel:+<dígitos>` o `tel:<dígitos>` | 7–15 dígitos; sin separadores; prefijo internacional cuando exista |
| Texto | Texto UTF-8 sin transformar | No vacío; ≤ 1000 caracteres; saltos de línea preservados |
| Email | `mailto:<destinatario>?subject=<enc>&body=<enc>` | Destinatario ≤ 254; asunto ≤ 100; cuerpo ≤ 500; parámetros omitidos si están vacíos |
| vCard | vCard **3.0** con `BEGIN:VCARD` / `VERSION:3.0` / `END:VCARD`, `N` y `FN` obligatorios | UTF-8; escape RFC 2426 de `, ; \` y saltos de línea; solo campos informados; una tarjeta por QR (D-02) |

Los detalles de codificación de bajo nivel, los casos límite de cada lector y la matriz de compatibilidad pertenecen a la futura `QR Generation & Compatibility Specification` (PRD 9). Este documento fija **qué se produce** y **dónde se implementa**, no la tabla exhaustiva de casos.

#### 8.8.1. Normalización de URL (D-04)

Orden exacto de la normalización, implementada en `domain/payloads/url.ts` y verificada por pruebas de tabla:

| # | Paso | Resultado |
| --- | --- | --- |
| 1 | Recortar espacios exteriores | Cadena sin espacios iniciales/finales |
| 2 | Si empieza por `http://` o `https://` (sin distinguir mayúsculas), conservarla | La URL se mantiene **sin reescribirse** |
| 3 | Rechazar esquemas no admitidos: `javascript:`, `data:`, `file:`, `ftp:`, `mailto:`, `tel:` y cualquier otro esquema con autoridad (`^[a-z][a-z0-9+.-]*://`) | Error de validación de campo |
| 4 | En cualquier otro caso, anteponer `https://` y volver a validar (cubre dominio sin esquema, con puerto, con ruta o con consulta) | `www.ejemplo.com` → `https://www.ejemplo.com` |
| 5 | Validar la URL resultante y su longitud (≤ 2048) | Error si no es válida o excede el límite |

La detección del esquema es léxica (prefijo `http://`/`https://` y lista de esquemas prohibidos), **no** `new URL(valor)`: un valor como `ejemplo.com:8080/contacto` contiene dos puntos y `new URL` lo interpretaría erróneamente como esquema `ejemplo.com:`. Con la regla anterior se normaliza a `https://ejemplo.com:8080/contacto`.

No se normalizan mayúsculas del host, barras finales, rutas, parámetros ni fragmentos: se serializa la URL tal como quedó tras los pasos anteriores, sin reordenar ni recodificar componentes.

| Entrada | Payload generado |
| --- | --- |
| `www.ejemplo.com` | `https://www.ejemplo.com` |
| `ejemplo.com/contacto` | `https://ejemplo.com/contacto` |
| `http://ejemplo.com` | `http://ejemplo.com` |
| `https://ejemplo.com` | `https://ejemplo.com` |
| `javascript:alert(1)` | Rechazado |

#### 8.8.2. Mapeo de seguridad WiFi (D-03)

El dominio expone tres modos; el payload usa los identificadores del formato estándar WiFi:

| `WifiSecurity` (dominio) | Identificador en payload | Contraseña | Notas |
| --- | --- | --- | --- |
| `WPA` | `T:WPA` | Obligatoria | Cubre WPA, WPA2 y WPA3: el formato no distingue variantes |
| `WEP` | `T:WEP` | Obligatoria | Compatibilidad heredada; se admite, no se recomienda |
| `OPEN` | `T:nopass` | No se pide ni se emite `P:` | Red sin contraseña |

Reglas: el campo `H:` se emite siempre (`true`/`false`); SSID y contraseña se escapan con `\` ante `\ ; , : "`; la contraseña se valida según el modo y **nunca** se registra en logs, analítica, nombres de archivo ni mensajes de error; la interfaz mantiene el aviso de que el QR contiene credenciales (10.4).

#### 8.8.3. Mapeo de propiedades vCard 3.0 (D-02)

Tarjeta única, UTF-8, líneas separadas por CRLF. Solo se emiten las propiedades con valor; `N` y `FN` se derivan del nombre y apellido y son la única pareja obligatoria.

| Propiedad | Origen en `VcardInput` | Forma |
| --- | --- | --- |
| `BEGIN` / `VERSION` / `END` | — | `BEGIN:VCARD`, `VERSION:3.0`, `END:VCARD` |
| `N` | `lastName`; `firstName` | `N:<apellido>;<nombre>;;;` |
| `FN` | `firstName` + `lastName` | `FN:<nombre> <apellido>` |
| `ORG` | `organization` | `ORG:<organización>` |
| `TITLE` | `jobTitle` | `TITLE:<cargo>` |
| `TEL` | `phone` | `TEL;TYPE=CELL:<teléfono>` |
| `EMAIL` | `email` | `EMAIL:<correo>` |
| `URL` | `website` | `URL:<sitio>` |
| `ADR` | `address` | `ADR:;;<dirección>;;;;` |

Escape obligatorio en los valores: `\` → `\\`, `;` → `\;`, `,` → `\,` y salto de línea → `\n`. Los campos opcionales vacíos se omiten por completo (no se emite `ORG:` vacío). Los valores largos se pliegan según RFC 2426 (línea lógica ≤ 75 octetos) antes de codificar. La compatibilidad se valida con la agenda de Android e iOS en la matriz de escaneo (F2 y F8).

### 8.9. Capacidad y desbordamiento

| Nivel ECC | Capacidad máxima en bytes (versión 40, ISO/IEC 18004) |
| --- | --- |
| M | 2331 |
| H | 1273 |

Consecuencias que la implementación debe respetar:

1. El límite de 1000 caracteres del tipo texto es un límite de **producto**; la capacidad real depende de los bytes UTF-8. 1000 caracteres con acentos o emojis pueden superar la capacidad de H (por ejemplo, con logotipo).
2. Antes de renderizar se consulta la versión/módulos con `qrcode-generator`. Si el payload no cabe, se bloquea la generación con un mensaje que indica **qué reducir** (texto, o quitar el logotipo) y nunca se trunca el payload.
3. El error `CAPACITY_EXCEEDED` es de generación, no de campo: se muestra en la región de estado y afecta a la vista previa, no al formulario.

### 8.10. Invariantes del dominio (verificables en pruebas)

| ID | Invariante |
| --- | --- |
| INV-01 | Todo `QrContent.payload` es una cadena no vacía y nunca HTML. |
| INV-02 | Ningún payload de URL usa un esquema distinto de `http`/`https`. |
| INV-03 | `errorCorrectionFor(style)` es la única fuente del nivel ECC. |
| INV-04 | `marginModules` está siempre entre 4 y 10. |
| INV-05 | El logotipo ocupa ≤ 20 % del área del QR y se dibuja recodificado desde canvas. |
| INV-06 | Ningún campo de formulario se persiste en el navegador ni se envía por red. |
| INV-07 | Los teléfonos contienen solo dígitos (y `+` solo en el payload `tel:` cuando aplica prefijo). |
| INV-08 | vCard siempre incluye `N` y `FN` y omite campos vacíos. |
| INV-09 | El nombre de archivo cumple `^generarunqr-(url|wifi|whatsapp|phone|text|email|vcard)-\d{8}-\d{4}\.(png|svg|pdf)$`. |
| INV-10 | Un QR en estado `stale` no puede descargarse como vigente. |
| INV-11 | La misma entrada produce siempre el mismo payload y el mismo SVG (determinismo). |
| INV-12 | Ningún módulo de `domain/` importa `qr-code-styling`, `jspdf`, React, Next ni el DOM. |
| INV-13 | En PDF, el ancho total del símbolo (matriz + zona de silencio) es exactamente el `PdfSizeMm` elegido, el símbolo es cuadrado, está centrado en A4 y no se aplica escalado distinto de 100 %. |
| INV-14 | Ningún payload WiFi contiene `P:` cuando la seguridad es `OPEN`, y toda contraseña WiFi queda fuera de logs, analítica, nombres de archivo y mensajes de error. |

---

## 9. Estrategia de integración con el backend futuro

### 9.1. Separación de responsabilidades

| Responsabilidad | Fase 1 | Futuro | Criterio |
| --- | --- | --- | --- |
| Validar y normalizar entradas | Cliente (dominio puro) | Sigue en el cliente; el backend **revalida** como defensa en profundidad | La validación de cliente es UX; la de servidor es seguridad |
| Construir payloads QR | Cliente | **No se mueve** | Es determinista, sin secretos y con datos sensibles (WiFi, contactos) |
| Codificar y renderizar el QR | Cliente | **No se mueve** salvo QR dinámicos (producto nuevo) | Privacidad por defecto (P-06) y latencia |
| Exportar PNG/SVG/PDF | Cliente | **No se mueve** | Mismo motivo; el servidor no aporta calidad ni privacidad |
| Metadatos SEO y contenido | Build estático | Puede moverse a un CMS **si** el contenido crece | Hoy son estáticos y versionados en el repositorio |
| Analítica de producto | Script de terceros en el cliente | Puede complementarse con eventos del backend | Los eventos actuales no necesitan servidor propio |
| Cuentas, sesiones, perfiles | No existe | Backend + proveedor OIDC | Requiere decisión de producto (hoy *Won't*) |
| Historial / sincronización de QR | No existe | Backend + base de datos | Solo con QR dinámicos o cuentas (fuera del MVP) |
| Seguimiento de escaneos | No existe | Backend + redirección | Producto nuevo; exige PRD nuevo |
| Límites de uso / anti-abuso | No aplica (no hay API) | Backend / CDN | Solo si se expone una API pública |
| Secretos y claves | No existen en el cliente | Solo en el backend | Un sitio estático no puede guardar secretos (13.4) |

Regla de migración: **nada se mueve al backend sin una razón funcional o de seguridad escrita**. «Podría escalar mejor» no es una razón válida para trasladar una operación local (P-10, sección 17).

### 9.2. Contrato de API

#### 9.2.1. Estilo y formato

| Aspecto | Decisión |
| --- | --- |
| Estilo | **REST sobre HTTPS con JSON** (no GraphQL, no gRPC-web, no tRPC) |
| Descripción | **OpenAPI 3.1** como contrato legible por máquina, versionado junto al backend |
| Prefijo | `/v1` en la ruta (`https://api.<dominio>/v1/...`) |
| Codificación | `application/json; charset=utf-8`; errores `application/problem+json` |
| Fechas | ISO 8601 en UTC (`2026-12-14T10:30:00Z`) |
| Identificadores | Cadenas opacas; el cliente nunca los interpreta |
| Recursos | Sustantivos en plural, minúsculas y guiones (`/v1/qr-jobs`) |
| Acciones no CRUD | Subruta explícita (`POST /v1/qr-jobs/{id}/cancel`) |
| Paginación | Por cursor (`?limit=&cursor=`), con `next_cursor` en la respuesta |
| Idempotencia | `Idempotency-Key` obligatorio en `POST` con efectos económicos o irreversibles |
| Correlación | `X-Request-Id` aceptado y devuelto; se registra en el backend, no en el cliente |
| CORS | Orígenes explícitos por entorno; sin comodines |
| Caché | `Cache-Control` explícito; nada sensible cacheable |

**Por qué REST + OpenAPI y no las alternativas:**

| Alternativa | Motivo del descarte |
| --- | --- |
| GraphQL | Un único backend con pocos recursos no necesita un lenguaje de consulta; añade complejidad de caché y de autorización por campo |
| tRPC | Acopla frontend y backend a TypeScript y a un contrato compartido por código; el backend puede usar otro lenguaje (C-03) |
| gRPC / gRPC-web | Herramientas y *proxies* adicionales para un CRUD pequeño; binario innecesario |
| Server Actions como contrato | Imposible de consumir desde otro cliente; acopla la integración a Next.js (prohibido por C-03/C-04) |

#### 9.2.2. Convenciones de respuesta

```jsonc
// 200 OK (colección)
{
  "data": [ { "id": "qr_01H...", "created_at": "2026-12-14T10:30:00Z" } ],
  "next_cursor": null
}

// 201 Created
{
  "data": { "id": "qr_01H...", "status": "pending" }
}
```

- Éxito: envoltorio `data` (objeto o lista) y `next_cursor` cuando aplique. Sin `data` y `error` en la misma respuesta.
- Nunca se devuelve el payload del QR si no es imprescindible; si se devuelve, se marca como dato sensible y no se registra.

#### 9.2.3. Errores (RFC 9457)

```jsonc
// 422 Unprocessable Content
{
  "type": "https://api.generarunqr.com/problems/validation",
  "title": "Datos inválidos",
  "status": 422,
  "detail": "El campo 'destination' no es una URL admitida.",
  "instance": "/v1/qr-jobs",
  "errors": [
    { "pointer": "/destination", "code": "unsupported_scheme" }
  ]
}
```

Reglas:

1. Todo error usa `application/problem+json` con `type`, `title`, `status`, `detail` e `instance`.
2. `errors[]` es opcional y solo para errores de validación, con `pointer` (JSON Pointer) y `code` estable.
3. `detail` es apto para usuario y **nunca** refleja el valor recibido (evita filtrar credenciales en logs o pantallas).
4. Los códigos (`code`) son estables y documentados; los mensajes pueden cambiar.
5. El cliente mapea `code` a mensajes en español; no muestra `detail` sin revisión.

La Fase 1 no produce ni consume estos errores. Se definen ahora porque son el punto de unión más difícil de cambiar después.

#### 9.2.4. Versionado y evolución

| Cambio | Permitido en `/v1` |
| --- | --- |
| Añadir campo opcional a la respuesta | Sí |
| Añadir parámetro de consulta opcional | Sí |
| Añadir un nuevo recurso | Sí |
| Cambiar el tipo de un campo, renombrarlo o eliminarlo | No: requiere `/v2` |
| Cambiar el significado de un código de error | No: requiere `/v2` |
| Añadir un valor a un enum de respuesta | Solo si el cliente tolera valores desconocidos (regla de cliente) |

El cliente debe ignorar campos desconocidos y **fallar de forma controlada** ante enums no reconocidos (nunca romper la UI). La retirada de una versión se anuncia con `Deprecation` y `Sunset` (RFC 9745 / RFC 8594) y un periodo mínimo acordado.

#### 9.2.5. Validación y documentación

- **Validación:** la fuente de verdad es el esquema OpenAPI + validación del backend. El frontend valida para UX; el backend valida para seguridad. Ninguna regla de negocio puede existir **solo** en el cliente cuando el dato se persiste.
- **Documentación:** OpenAPI generado o escrito por el equipo del backend, publicado y versionado; el frontend lo consume como referencia.
- **Pruebas de contrato:** el backend valida respuestas contra el esquema en CI; el frontend mantiene pruebas con respuestas de ejemplo del contrato. Cuando exista, se evaluará generar tipos con `openapi-typescript` y validar respuestas con zod en el cliente.
- **Compatibilidad:** un cambio incompatible sin `/v2` es un defecto, no una decisión.

### 9.3. Frontera de integración en el frontend

#### 9.3.1. Qué se implementa ahora y qué no

En la Fase 1 **no se crea** el cliente HTTP: no hay ningún endpoint que consumir y crearlo sería una abstracción sin problema presente (P-10). Lo que sí se crea es:

1. La variable pública `NEXT_PUBLIC_API_BASE_URL` **opcional y sin usar** en `lib/config.ts`, documentada como reservada.
2. La regla de que ningún componente de UI hará `fetch` directo: cuando exista una llamada, irá en `features/<feature>/api/` sobre un cliente común.
3. La decisión de que el cliente es **HTTP puro del navegador**, no Server Actions ni Route Handlers proxy.

#### 9.3.2. Forma prevista del cliente (a implementar cuando exista el primer endpoint)

```ts
// lib/api/client.ts — FUTURO (no existe en Fase 1)
import { z } from 'zod';

export type ApiError = {
  status: number;
  code: string;
  title: string;
  detail: string;
  requestId?: string;
};

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ApiError };

export type ApiClient = {
  get<T>(path: string, schema: z.ZodType<T>): Promise<ApiResult<T>>;
  post<T>(path: string, body: unknown, schema: z.ZodType<T>): Promise<ApiResult<T>>;
};

export function createApiClient(options: {
  baseUrl: string;
  fetchImpl?: typeof fetch;
}): ApiClient;
```

Propiedades exigidas al cliente futuro:

| Propiedad | Razón |
| --- | --- |
| `baseUrl` inyectada por configuración | Cambiar de entorno sin recompilar lógica |
| Validación de respuesta con zod | El contrato se comprueba en ejecución; un cambio incompatible se detecta |
| Normalización a `ApiError` | La UI trata todos los errores igual, con o sin backend |
| `AbortSignal` en cada operación | Cancelación al desmontar o al reintentar |
| `credentials: 'include'` cuando exista autenticación | Cookies HttpOnly gestionadas por el backend (9.4) |
| Sin lógica de negocio | Solo transporte, validación de forma y mapeo de errores |
| *Timeouts* explícitos | Evitar esperas indefinidas en móvil |
| Sin reintentos automáticos en `POST` no idempotentes | Evitar duplicados; usar `Idempotency-Key` |

#### 9.3.3. Dónde se consume

```
features/<feature>/api/<resource>.ts   → funciones tipadas del recurso (p. ej. createQrJob)
        ↓ usa
lib/api/client.ts                     → transporte + validación + errores
        ↓
components/hooks del feature          → solo estados de UI (loading, error, data)
```

Un componente **nunca** construye una URL, ni interpreta un `status`, ni lee `response.json()` directamente.

### 9.4. Autenticación futura

No se implementa en la Fase 1 (C-06). Si el producto incorpora cuentas, el camino previsto es:

| Aspecto | Decisión prevista |
| --- | --- |
| Protocolo | **OpenID Connect, Authorization Code + PKCE** contra un proveedor de identidad (Keycloak, Auth0, Cognito u otro) |
| Quién gestiona tokens | El **backend** actúa como cliente confidencial/OIDC; el frontend nunca guarda tokens de refresco |
| Sesión del navegador | Cookie `HttpOnly`, `Secure`, `SameSite=Lax` (o `None` si el API está en otro sitio), emitida por el backend |
| CSRF | Doble envío (*double-submit*) con cookie legible + cabecera, en mutaciones |
| CORS | Origen del sitio explícito y `Access-Control-Allow-Credentials: true` |
| Frontend | No hay estado de sesión global en la Fase 1; cuando exista, un proveedor de sesión del feature correspondiente consultará `GET /v1/me` |
| Prohibiciones | Tokens en `localStorage`, JWT de larga duración en el cliente, autenticación dentro de Next.js |
| Rutas protegidas | Se resuelven en el backend (401/403) y la UI redirige; no hay middleware de Next que valide sesiones |

Preparación mínima actual: no introducir suposiciones que impidan este modelo (por ejemplo, no asumir que todas las peticiones serán anónimas para siempre, no usar `fetch` con credenciales deshabilitadas de forma global).

### 9.5. Migración incremental

| # | Paso | Disparador | Cambio concreto | Lo que **no** se toca |
| --- | --- | --- | --- | --- |
| 1 | Definir configuración de entorno | Antes del primer endpoint | `lib/config.ts` expone `API_BASE_URL` opcional | Dominio, UI, exportadores |
| 2 | Publicar contrato | Cuando el backend exista | OpenAPI 3.1 `/v1` revisado por ambos equipos | Nada del frontend |
| 3 | Implementar cliente HTTP | Primera operación real | `lib/api/client.ts` + `features/<x>/api/` | Componentes existentes |
| 4 | Añadir estado remoto | Cuando haya datos del servidor | `@tanstack/react-query` (ya instalado) en el feature que lo necesite | Estado local del generador |
| 5 | Añadir autenticación | Cuando el producto lo requiera | Cookie de sesión + `GET /v1/me` + guardas de UI | Generación de QR (sigue local) |
| 6 | Mover una responsabilidad | Solo con justificación escrita | Nueva ruta en el backend + adaptador en el frontend | Contrato de los payloads |
| 7 | Retirar un paso del cliente | Cuando el backend lo reemplace con ventaja | Eliminar la función local y sus pruebas | El resto del dominio |

Condiciones que dispararían una revisión arquitectónica (no comprometidas):

- El producto requiere QR dinámicos, historial o cuentas → nuevo PRD, backend real, autenticación.
- La matriz de escaneo exige un renderizador distinto → cambiar el adaptador, no el dominio.
- El presupuesto de rendimiento no se cumple → evaluar Web Worker o render en servidor **solo** si hay medición que lo justifique.
- El contenido editorial crece a decenas de páginas → CMS o generación de contenido fuera de Next.js, con el mismo hosting estático.

---

## 10. Arquitectura de seguridad y privacidad

### 10.1. Modelo de amenazas (resumen)

| Activo / vector | Amenaza | Control en Fase 1 | Requisito futuro |
| --- | --- | --- | --- |
| Payload del QR (WiFi, contacto, teléfono, email) | Fuga a red, analítica, logs o almacenamiento | Solo memoria; sin persistencia; eventos con parámetros cerrados; revisión de red como criterio de aceptación | Si el backend almacena contenido, cifrado en reposo y retención mínima |
| Entrada de usuario | XSS por HTML/SVG/JS | React escapa por defecto; nada de `dangerouslySetInnerHTML` con datos; payload tratado como texto | Validación y escape en backend |
| Archivo de logotipo | SVG con scripts, GIF animado, bomba de descompresión, archivo enorme | Rechazo de SVG/GIF; firma de bytes; límites de peso y dimensiones; recodificación en canvas | Análisis antivirus si se subiera a servidor (no previsto) |
| Terceros (analítica, publicidad) | Exfiltración de datos, *fingerprinting*, degradación | Sin payload en eventos; scripts diferidos; CSP con orígenes explícitos; consentimiento cuando aplique | N/A |
| Dependencias | Paquete comprometido o abandonado | Versiones fijadas, `npm audit`, revisión de mantenimiento antes de adoptar | Actualizaciones y política de parches |
| Configuración | Secreto expuesto en el bundle | No hay secretos: todo lo `NEXT_PUBLIC_*` es público por definición | Secretos solo en backend |
| Dominio / transporte | Interceptación, *downgrade* | HTTPS obligatorio, HSTS en el host | TLS y HSTS también en el API |
| API futura | Acceso no autorizado, abuso, inyección | No aplica en Fase 1 | Autenticación, autorización, límites, validación y auditoría |

### 10.2. Prevención de XSS y codificación de salida

1. El payload se trata **siempre** como texto opaco: se pasa al codificador QR y, como mucho, se muestra en un `<textarea>` o en texto plano (nunca como valor de algo distinto).
2. Prohibido `dangerouslySetInnerHTML` con datos de usuario. El único HTML generado por el sitio es el JSON-LD de contenido propio, serializado con `JSON.stringify` desde un objeto tipado.
3. El SVG del QR se muestra como `<img src="data:image/svg+xml,...">`, no inyectado en el DOM: aunque el generador es propio, se evita dar al SVG acceso al contexto de la página.
4. El logotipo se dibuja desde un `data:` URI PNG recodificado; nunca desde el archivo original del usuario.
5. No se usa `eval`, `new Function`, `innerHTML` ni `document.write` en ningún punto.
6. Los datos de formulario nunca se interpolan en atributos (`href`, `src`, `style`) sin validación previa.

### 10.3. Validación de entradas

| Entrada | Validación de forma (zod) | Validación semántica (dominio) |
| --- | --- | --- |
| URL | Cadena, longitud ≤ 2048 | Conserva `http:`/`https:`; antepone `https://` si falta esquema; rechaza `javascript:`/`data:`/`file:`/`ftp:`; no altera ruta, parámetros ni fragmento (D-04) |
| WiFi | SSID 1–32 bytes; seguridad en enum `WPA\|WEP\|OPEN`; contraseña obligatoria salvo en `OPEN` | Mapeo `WPA→T:WPA`, `WEP→T:WEP`, `OPEN→T:nopass`; escape de `\ ; , : "` en SSID y contraseña; omisión de `P:` en red abierta; contraseña nunca en logs (D-03) |
| WhatsApp / teléfono | 7–15 dígitos tras limpieza | Eliminación de espacios, guiones y paréntesis; prefijo `+` solo cuando aplica |
| Email | Formato local@dominio, ≤ 254 | Percent-encoding de asunto y cuerpo |
| Texto | 1–1000, no solo espacios | UTF-8; verificación de capacidad real |
| vCard | `firstName` obligatorio; campos ≤ 200 | vCard 3.0 con `N`/`FN`; UTF-8; escape RFC 2426 (`\ ; ,` y salto de línea); omisión de vacíos; plegado ≤ 75 octetos; una tarjeta (D-02) |
| Logotipo | Tipo declarado, tamaño, dimensiones | Firma real, área ≤ 20 %, recodificación |

Los mensajes de error son específicos y no reflejan el valor introducido cuando es sensible (por ejemplo, no se repite la contraseña WiFi en el mensaje).

### 10.4. Contenido sensible del QR

Un QR estático es legible por cualquiera que lo fotografíe; eso no se puede mitigar técnicamente. Sí se puede evitar que la aplicación lo empeore:

- Aviso visible y obligatorio en WiFi: el QR contiene credenciales (PRD 3.3.2).
- Aviso general de que el contenido es legible por terceros, cerca de la vista previa.
- El payload no se incluye en el nombre del archivo, ni en la URL, ni en el título del documento, ni en metadatos de la página.
- `title`/`alt` de la vista previa describen el **tipo** de QR, nunca el contenido.
- No se ofrece «compartir» ni «copiar enlace» con el contenido.
- Al recargar se pierde el trabajo: es un coste aceptado (R-13) que evita dejar credenciales en equipos compartidos.

### 10.5. Procesamiento de archivos (logotipo)

| Paso | Comprobación | Acción si falla |
| --- | --- | --- |
| 1. Tipo declarado | `file.type` ∈ {`image/png`, `image/jpeg`, `image/webp`} | Rechazo con motivo |
| 2. Firma de bytes | PNG `89 50 4E 47 0D 0A 1A 0A`; JPEG `FF D8 FF`; WebP `52 49 46 46 … 57 45 42 50` | Rechazo (cubre extensiones falsas y SVG/GIF) |
| 3. Peso | ≤ 1 MB (1 048 576 bytes) | Rechazo |
| 4. Dimensiones | ≤ 1024 × 1024 | Rechazo |
| 5. Decodificación | `createImageBitmap` (o `Image` como alternativa) | Rechazo si no decodifica |
| 6. Recodificación | Dibujo en canvas y exportación a PNG `data:` URI | Sustituye al archivo original |
| 7. Área en el QR | ≤ 20 % del área del QR | Ajuste o rechazo; activa ECC H |
| 8. Memoria | Canvas temporal liberado tras el uso | — |

Ningún byte del archivo sale del navegador. No se usa `URL.createObjectURL` con el archivo original para dibujarlo si puede evitarse; si se usa, se revoca inmediatamente.

### 10.6. Terceros, consentimiento y publicidad

| Tercero | Datos que recibe | Control |
| --- | --- | --- |
| Analítica | Ruta, referente, dispositivo, eventos permitidos | Sin cookies por defecto; sin payload; sin identificadores personales; script con `defer` |
| Publicidad | Contexto de la página, cookies del proveedor | Script diferido; consentimiento previo cuando la jurisdicción lo exija; `ads.txt`; CSP con orígenes explícitos |
| Reporte de errores | Mensaje, pila, URL de la página, navegador | `sendDefaultPii: false`; `beforeSend` que elimina campos de formulario; sin *replay* en la Fase 1 |

Reglas:

1. Ningún script de terceros se carga en el `head` bloqueando el render.
2. Los scripts no reciben el payload, ni el contenido de los campos, ni el nombre del archivo.
3. Con bloqueador de anuncios activo, el sitio funciona igual (PRD 3.12, 7.1).
4. La política de privacidad publicada describe exactamente estos terceros y sus finalidades (PRD 5.3).

### 10.7. Cabeceras de seguridad y CSP

Al ser una exportación estática, **Next.js no puede emitir cabeceras** (`headers()` no está disponible). Se configuran en el host:

```jsonc
// vercel.json (extracto) — el equivalente en Cloudflare Pages es public/_headers
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "Strict-Transport-Security", "value": "max-age=63072000; includeSubDomains; preload" },
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=()" },
        { "key": "Content-Security-Policy", "value": "default-src 'self'; script-src 'self' 'unsafe-inline' <origenes-analitica> <origenes-publicidad>; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: <origenes-publicidad>; font-src 'self'; connect-src 'self' <origenes-analitica> <origenes-error>; frame-src <origenes-publicidad>; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'" }
      ]
    }
  ]
}
```

Limitaciones y decisiones asociadas:

- **`'unsafe-inline'` en `script-src`:** la exportación estática no permite *nonces* por petición. Se compensa con la ausencia total de HTML generado por el usuario y con `object-src 'none'`, `base-uri 'none'` y `frame-ancestors 'none'`. Es una concesión consciente, registrada en ADR-001.
- **Lista de orígenes de terceros:** se completa y revisa al activar analítica y publicidad, con la documentación vigente de cada proveedor. En la Fase 1, sin terceros activos, la CSP se publica con la lista mínima (`'self'`).
- **`report-uri`/`report-to`:** opcional; si se activa, apunta a un colector propio que no recibe datos de usuario.

### 10.8. Variables de entorno y secretos

Un sitio estático **no puede contener secretos**: todo lo que llega al navegador es público. Por tanto:

- No existe ninguna variable privada en la Fase 1 (ni claves de analítica con permiso de escritura, ni tokens de API).
- Las claves de proveedores (por ejemplo, un `site_id` de analítica) son identificadores públicos por diseño; aun así, se documentan como públicas en 13.2.
- Cualquier secreto futuro pertenece al backend y nunca al bundle.
- Regla de revisión: si una variable aparece con prefijo `NEXT_PUBLIC_`, se asume pública y se revisa su contenido en el *pull request*.

### 10.9. Dependencias

- Versiones fijadas (sin `^` en las dependencias críticas del generador: QR, PDF) para que un cambio de terceros no altere el build sin revisión.
- `npm audit` en CI (según `docs/CI-CD.md`); revisión manual de vulnerabilidades altas.
- Antes de adoptar una dependencia: licencia, mantenimiento, tamaño, tipos y superficie (sección 15).
- Lockfile versionado y no editado a mano (AGENTS.md 8).
- No se habilitan *postinstall* scripts de paquetes no revisados.

### 10.10. Política de logs

| Se registra | No se registra nunca |
| --- | --- |
| Código de error, tipo de QR, formato de exportación, navegador, versión de la app, duración de la operación | Payload, SSID, contraseña WiFi, teléfono, email, campos de vCard, contenido de texto, nombre del archivo, imagen del logotipo |
| Eventos de analítica con parámetros permitidos | Cualquier campo de formulario |
| Fallos de terceros (sin URL con parámetros) | Identificadores personales o de sesión estables |

El servidor no registra nada del contenido porque no lo recibe. El cliente no envía logs de contenido porque no los construye.

### 10.11. Requisitos de seguridad del backend futuro (no implementados)

Cuando exista: autenticación OIDC + PKCE, autorización por recurso, validación y normalización del lado servidor, límites de tasa y cuotas, protección antiabuso, cabeceras de seguridad propias, CORS restringido, gestión de secretos en el proveedor, cifrado en tránsito y reposo, auditoría de accesos, retención mínima y borrado verificable de datos personales.

---

## 11. Arquitectura de rendimiento

### 11.1. Presupuesto y reparto del JavaScript

| Bloque | Momento de carga | Presupuesto (propuesto) |
| --- | --- | --- |
| HTML + CSS + shell | Inmediato (estático) | HTML ≤ 60 kB; CSS ≤ 40 kB |
| React + isla del generador (selector, formularios, estado) | Inmediato | Incluido en el límite global |
| **Total JS inicial** | Al cargar | **≤ 250 kB gzip** (NFR-006) |
| `qr-code-styling` + codificador | `import()` al primer render de QR | Chunk separado; no cuenta en el inicial |
| `jspdf` + `svg2pdf.js` | `import()` al elegir PDF | Chunk separado; su peso se mide en build antes de fijar cualquier objetivo |
| Analítica | Tras interacción o `requestIdleCallback` | 0 en el camino crítico |
| Publicidad | Tras interacción/consentimiento | 0 en el camino crítico |
| Sentry | Tras `load`, con muestreo | Pequeño; sin *replay* en Fase 1 |

La decisión de cargar QR y PDF de forma diferida es la principal palanca para cumplir NFR-006 sin renunciar a la funcionalidad (ADR-013).

### 11.2. Estrategias concretas

1. **Estático primero:** la página se sirve como HTML pregenerado; el contenido SEO no depende de JavaScript.
2. **Isla mínima:** `'use client'` solo en el generador; el resto no hidrata.
3. **`import()` dinámico** del renderizador y de los exportadores, con estado de carga en la UI solo si supera 150 ms (PRD 3.5).
4. ***Debounce* de 100 ms** para la vista previa (objetivo ≤ 200 ms de actualización, NFR-005) y cancelación de renders obsoletos (última versión gana).
5. **Sin re-render del árbol completo:** el SVG se guarda como cadena en el estado; el panel de vista previa solo cambia cuando cambia esa cadena.
6. **Una sola generación por cambio válido**, no una por pulsación de tecla.
7. **Fuentes locales** (`@fontsource-variable/*`) con `font-display: swap`; sin solicitudes a Google Fonts.
8. **Sin imágenes pesadas** en la ruta crítica; iconos SVG inline de `lucide-react`.
9. **Sin polyfills innecesarios:** la matriz NFR-007 (últimas 2 versiones, iOS ≥ 16) permite usar APIs modernas con alternativas puntuales (`createImageBitmap` → `Image`).
10. **CSS de Tailwind 4** generado en build; sin CSS-in-JS en ejecución.

### 11.3. Objetivos medibles (propuestos) y cómo se verifican

| Métrica | Objetivo | Método | Estado |
| --- | --- | --- | --- |
| LCP p75 (móvil y escritorio) | ≤ 2,5 s | Lighthouse móvil + datos de campo cuando existan | Propuesto (NFR-001) |
| INP p75 | ≤ 200 ms | Medición de interacción y campo | Propuesto (NFR-002) |
| CLS p75 (con anuncios) | ≤ 0,1 | Lighthouse + medición antes/después de cargar anuncios | Propuesto (NFR-003) |
| Generación de QR | ≤ 500 ms p95 en móvil de gama media 2022+ | Pruebas repetidas en dispositivo de referencia | Propuesto (NFR-004) |
| Actualización de vista previa | ≤ 200 ms p95 | Medición de interacción | Propuesto (NFR-005) |
| JS inicial | ≤ 250 kB gzip | Informe de `next build` + auditoría de red | Propuesto (NFR-006) |
| Peso del chunk de PDF | Se mide y se documenta antes de optimizar | Informe de build | Por medir |

Ningún valor de esta tabla se presenta como resultado. La sección 16 incluye la fase en la que cada uno se mide.

### 11.4. Impacto de la publicidad

- Los dos slots reservan altura desde el primer render; el anuncio se inserta dentro de ese espacio, sin desplazar contenido.
- La carga se activa después de la primera interacción o en tiempo ocioso, nunca antes del LCP.
- Un bloqueador o un fallo de la red publicitaria deja el hueco vacío con la etiqueta «Publicidad» y sin errores visibles.
- Si el impacto en CWV es inaceptable, se reduce el número de slots o se retira la publicidad: la funcionalidad no depende de ella (PRD 5.6).

### 11.5. Compatibilidad y accesibilidad como rendimiento percibido

- En iOS Safari se evita el rasterizado innecesario de SVG grandes; la vista previa usa una resolución de presentación.
- Los controles tienen área táctil ≥ 44 × 44 px CSS (FR-033), lo que reduce errores de interacción en móvil.
- Las animaciones respetan `prefers-reduced-motion`; no hay animaciones en el camino crítico.

---

## 12. Manejo de errores y observabilidad

### 12.1. Taxonomía de errores

| Categoría | Origen | Código interno | Mensaje al usuario | ¿Se reporta? |
| --- | --- | --- | --- | --- |
| Validación de campo | Esquema zod | `FIELD_*` | Específico, junto al campo (FR-003) | No (ruido) |
| Capacidad | Codificador | `CAPACITY_EXCEEDED` | «El contenido es demasiado largo para este QR. Reduce el texto o quita el logotipo.» | Agregado, sin contenido |
| Payload no codificable | Codificador | `PAYLOAD_NOT_ENCODABLE` | «No se pudo generar el QR con estos datos. Revisa los caracteres.» | Sí, sin contenido |
| Logotipo inválido | Validación de archivo | `LOGO_INVALID` / `LOGO_TOO_LARGE` | Motivo concreto (tipo, peso, dimensiones) | No |
| Render | Librería QR | `RENDER_FAILED` | «No se pudo dibujar el QR. Inténtalo de nuevo.» | Sí, con navegador y versión |
| Exportación | jsPDF/svg2pdf/Blob | `EXPORT_FAILED` | «No se pudo descargar el archivo. Reintentar.» | Sí, con formato |
| Terceros | Publicidad/analítica | `THIRD_PARTY_FAILED` | Sin mensaje visible (degradación silenciosa) | Solo agregado |
| Inesperado | Cualquier componente | `UNEXPECTED` | Página o bloque de error genérico | Sí, con pila y contexto sin PII |

### 12.2. Comportamiento en la interfaz

1. **Errores de campo:** junto al control, con `aria-describedby` y `aria-invalid`; al enviar, el foco va al primer campo inválido (FR-003).
2. **Errores de generación:** en la región de estado (`role="status"`/`aria-live="polite"`), con acción correctiva; nunca sustituyen al formulario.
3. **Errores de exportación:** en la barra de descarga, con botón «Reintentar» que conserva todo el estado.
4. **Errores inesperados:** *error boundary* del generador que permite recargar solo el bloque; *error boundary* de ruta para el resto.
5. **Errores de terceros:** invisibles para el usuario; el layout y el generador no cambian.

Todos los mensajes son en español, sin jerga técnica, y describen **qué hacer**, no solo qué falló.

### 12.3. Registro interno

- Formato estructurado en el cliente: `{ level, code, context, release, environment }`.
- `context` solo admite: tipo de QR, formato de exportación, navegador, duración, tamaño del logo en bytes (nunca su contenido), número de módulos.
- Sin payload, sin campos, sin nombre de archivo, sin URL con parámetros.
- Muestreo: errores al 100 %; eventos de rendimiento a una fracción configurable.

### 12.4. Monitoreo y reporte de errores

| Aspecto | Decisión |
| --- | --- |
| Herramienta | **Sentry** (`@sentry/browser`), integrado sin plugin específico de Next.js |
| Inicialización | Tras `load`, en el cliente, solo si `NEXT_PUBLIC_SENTRY_DSN` está definida |
| PII | `sendDefaultPii: false`; `beforeSend` elimina `extra`, `request.data` y cualquier campo de formulario |
| Session Replay | **Desactivado** en Fase 1 (podría capturar credenciales WiFi) |
| Entornos | `environment` distingue preview y producción; `release` usa el commit |
| Rendimiento | Web Vitals enviados como mediciones, sin datos de usuario |
| Alertas | Errores nuevos y tasa de error por encima de un umbral, revisadas manualmente |

### 12.5. Fallos de terceros

- Analítica: `track()` nunca lanza; si el script no existe, es un no-op.
- Publicidad: `AdSlot` captura errores de carga y de `push`; el contenedor mantiene su altura.
- Sentry: si el DSN falla o está bloqueado, la aplicación no se ve afectada.

### 12.6. Errores del backend futuro

El cliente traducirá `application/problem+json` a `ApiError` (9.3.2) y aplicará esta tabla:

| `status` | Tratamiento en la UI |
| --- | --- |
| 400 / 422 | Error de formulario mapeado por `pointer` |
| 401 | Redirección a inicio de sesión (cuando exista) |
| 403 | Mensaje de permisos |
| 404 | Recurso no encontrado, sin reintento automático |
| 409 | Conflicto con acción del usuario; explicar y ofrecer recargar |
| 429 | Espera indicada por `Retry-After` |
| 5xx | Error con reintento manual, nunca automático en `POST` |

---

## 13. Entornos de desarrollo y configuración

### 13.1. Entornos

| Entorno | Propósito | Build | Indexable | Terceros activos |
| --- | --- | --- | --- | --- |
| **Local** | Desarrollo y pruebas | `next dev` | No | Desactivados por defecto |
| **Preview** | Revisión por PR | `next build` (export) | **No** (`X-Robots-Tag: noindex` en el host + `robots` restrictivo) | Desactivados salvo prueba explícita |
| **Producción** | Sitio público | `next build` (export) | Sí | Analítica y publicidad según configuración |

No se crea un entorno *staging* permanente: sin datos ni backend, un *preview* por PR cubre la validación y reduce coste operativo (P-11). Si el producto incorpora backend, se añadirá *staging* con su propio API y credenciales.

### 13.2. Variables de entorno

| Variable | Ámbito | Pública | Obligatoria | Uso |
| --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | Build | Sí | Sí | Canonical, sitemap, Open Graph |
| `NEXT_PUBLIC_APP_ENV` | Build | Sí | Sí | `local` \| `preview` \| `production`; controla noindex y depuración |
| `NEXT_PUBLIC_ANALYTICS_ENABLED` | Build | Sí | No (default `false`) | Activa el script de analítica |
| `NEXT_PUBLIC_ANALYTICS_DOMAIN` | Build | Sí | No | Identificador público del sitio en el proveedor |
| `NEXT_PUBLIC_ADS_ENABLED` | Build | Sí | No (default `false`) | Activa los slots publicitarios |
| `NEXT_PUBLIC_ADS_CLIENT` | Build | Sí | No | Identificador público del cliente publicitario |
| `NEXT_PUBLIC_SENTRY_DSN` | Build | Sí | No | DSN de errores; si falta, no se inicializa |
| `NEXT_PUBLIC_API_BASE_URL` | Build | Sí | No | **Reservada**: base del backend futuro (9.5) |

Reglas:

- Ninguna variable privada en la Fase 1 (10.8).
- Los valores se validan con zod en `lib/config.ts`; un valor inválido **rompe el build**, no la producción.
- No se inventan valores en el repositorio: los entornos se configuran en el proveedor de hosting. Se puede versionar un `.env.example` con claves vacías y comentarios, nunca con secretos reales.

### 13.3. Configuración en build vs ejecución

| Tipo | Fase 1 |
| --- | --- |
| Build-time | Todo: `NEXT_PUBLIC_*` se inlinea en el bundle al compilar |
| Runtime | No existe: no hay servidor propio que lea variables en ejecución |
| Consecuencia | Cambiar una variable exige reconstruir y desplegar; es aceptable por la frecuencia baja de cambios |

```ts
// lib/config.ts (esquema previsto)
import { z } from 'zod';

const configSchema = z.object({
  appUrl: z.string().url(),
  appEnv: z.enum(['local', 'preview', 'production']),
  analyticsEnabled: z.coerce.boolean().default(false),
  analyticsDomain: z.string().optional(),
  adsEnabled: z.coerce.boolean().default(false),
  adsClient: z.string().optional(),
  sentryDsn: z.string().url().optional(),
  apiBaseUrl: z.string().url().optional(),
});

export const config = configSchema.parse({
  appUrl: process.env.NEXT_PUBLIC_APP_URL,
  appEnv: process.env.NEXT_PUBLIC_APP_ENV,
  analyticsEnabled: process.env.NEXT_PUBLIC_ANALYTICS_ENABLED,
  analyticsDomain: process.env.NEXT_PUBLIC_ANALYTICS_DOMAIN,
  adsEnabled: process.env.NEXT_PUBLIC_ADS_ENABLED,
  adsClient: process.env.NEXT_PUBLIC_ADS_CLIENT,
  sentryDsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL,
});
```

Nota: `z.coerce.boolean()` convierte cualquier cadena no vacía en `true`; en la implementación se usará un preprocesador explícito (`'true'`/`'false'`) y una prueba unitaria para evitar activar publicidad por accidente.

### 13.4. Secretos

No hay secretos en la Fase 1. Si en el futuro se requiere una firma (por ejemplo, un token de verificación de dominio o una clave de API para un servicio de terceros), se evaluará un pequeño componente de servidor **fuera** de esta arquitectura estática, nunca una variable privada en el bundle.

### 13.5. Feature flags

Solo *flags* de build, con valores booleanos: analítica, publicidad y depuración. No se introduce un servicio de *feature flags*: el coste y la complejidad no se justifican para tres interruptores (P-01).

### 13.6. Dominio, HTTPS y despliegue

- Dominio definitivo pendiente (S-01). HTTPS obligatorio, con HSTS tras verificar todos los subdominios.
- Despliegue: build → artefacto `out/` → CDN. Sin pasos manuales sobre archivos generados.
- Rollback: redespliegue del artefacto anterior (inmutable); no hay migraciones de datos que revertir.
- Previews: cada PR obtiene una URL propia con `noindex`.
- Verificación post-despliegue: página 200, canonical correcto, sitemap accesible, `robots` correcto, cabeceras presentes y CSP sin errores en consola.

---

## 14. Registros de decisiones de arquitectura (ADR)

Cada ADR sigue el mismo formato: título, estado, contexto, problema, decisión, alternativas, motivos, consecuencias, riesgos y condiciones de revisión. Solo se registran decisiones que cambian la forma del sistema o su evolución; no hay ADR para detalles triviales.

### ADR-001 — Next.js 16.5.1 con App Router y exportación estática

**Estado:** Aceptado · **Fecha:** 14/12/2026 · **Ámbito:** Aplicación completa

- **Contexto:** el repositorio ya contiene un proyecto Next.js 16.5.1 con React 19 y Tailwind 4. El producto no tiene backend en la Fase 1 y su única ruta es una página pública con una isla interactiva.
- **Problema:** elegir configuración de Next.js que permita SEO, rendimiento y una isla de cliente, sin crear un runtime de servidor que el producto no necesita y que abriría la puerta a acoplarse a mecanismos específicos del framework.
- **Decisión:** App Router; `output: 'export'`; Server Components para layout, metadatos y contenido; un único límite `'use client'` para el generador; cero Route Handlers, Server Actions, Middleware e ISR; `images.unoptimized: true`; Turbopack para dev y build.
- **Alternativas consideradas:** (a) Next.js con SSR por petición; (b) Next.js estático con Route Handlers y Server Actions «para el futuro»; (c) Astro/Vite SPA (prohibido por C-01); (d) SPA con React Router.
- **Motivos:** el build estático convierte la restricción «sin backend» en un error de compilación; mejor LCP y disponibilidad por CDN; coste operativo mínimo; SEO con HTML completo; el artefacto es portable entre hosts.
- **Consecuencias:** no hay `next start`; las cabeceras se configuran en el host; no hay optimización de imágenes ni ISR; `'unsafe-inline'` es necesario en `script-src` porque no hay *nonces* sin servidor; cualquier cambio de contenido exige rebuild.
- **Riesgos:** que una necesidad futura (p. ej. páginas generadas por usuario) no encaje en estático; mitigación: esa necesidad sería un producto nuevo con su propio PRD y backend.
- **Condiciones de revisión:** se requiere SSR/ISR por contenido dinámico, autenticación con sesión en el mismo origen o un BFF; o la CSP exige *nonces* por petición.

### ADR-002 — Generación y exportación 100 % en el cliente, sin persistencia

**Estado:** Aceptado · **Fecha:** 14/12/2026 · **Ámbito:** Dominio, privacidad, rendimiento

- **Contexto:** los payloads incluyen contraseñas WiFi, teléfonos, emails y datos de contacto. El PRD exige que nada de eso se transmita ni se persista (FR-035, NFR-010).
- **Problema:** decidir dónde se validan, codifican y exportan los QR, y qué se guarda entre visitas.
- **Decisión:** toda la cadena (validación, normalización, payload, codificación, render, exportación) ocurre en el navegador. El estado vive solo en memoria. Prohibido `localStorage`, `sessionStorage`, cookies, IndexedDB, URL y logs para el contenido. Sin backend.
- **Alternativas consideradas:** (a) API de generación propia; (b) generación en servidor con devolución de imagen; (c) generación en cliente con persistencia local para recuperar el trabajo.
- **Motivos:** elimina por diseño la fuga de datos; elimina la superficie de ataque de un servicio que recibe credenciales; no hay coste de cómputo ni de almacenamiento; funciona sin conexión después de cargar; latencia local.
- **Consecuencias:** perder el trabajo al recargar (R-13, aceptado); la disponibilidad depende del dispositivo; los límites de contenido deben ser conservadores; el servidor no puede auditar ni limitar el uso.
- **Riesgos:** un cambio futuro que añada «guardar en la nube» rompería esta garantía sin que nadie lo note; mitigación: la invariante INV-06 y la revisión de red como criterio de aceptación.
- **Condiciones de revisión:** solo si el producto incorpora cuentas o QR dinámicos, y con una decisión explícita de privacidad y retención.

### ADR-003 — `qr-code-styling` encapsulada tras un adaptador de renderizado

**Estado:** Aceptado · **Fecha:** 14/12/2026 · **Ámbito:** Representación

- **Contexto:** se necesitan siete tipos, estilos de módulos y esquinas, logotipo, margen en módulos, SVG y PNG, todo local.
- **Problema:** ninguna librería ligera cubre estilos + logo + SVG + PNG; la más completa tiene un mantenedor principal y mantiene incidencias abiertas.
- **Decisión:** usar `qr-code-styling@1.9.2` como único renderizador, detrás de la interfaz `QrRenderer` (`renderSvg`, `renderPng`, métricas). El dominio no la importa. El margen se convierte de módulos a píxeles con el número de módulos de `qrcode-generator`.
- **Alternativas consideradas:** `qrcode@1.5.4` (sin estilos ni logo); `qrcode-generator` solo (solo matriz); `react-qr-code` (sin raster ni estilos); API comercial (prohibida por privacidad); render propio sobre la matriz (reimplementar la estética y el logo: alto coste y riesgo).
- **Motivos:** es la única opción local que cubre los requisitos visuales; su salida SVG permite la paridad de exportación; el adaptador limita el coste de sustituirla.
- **Consecuencias:** se depende de una librería externa con su propio modelo de opciones; los nombres de patrón deben traducirse; la conversión de margen requiere prueba; el bundle del renderizador es un chunk diferido.
- **Riesgos:** mantenimiento insuficiente; patrón o esquina que no pasa la matriz de escaneo; diferencias de rasterizado entre navegadores.
- **Condiciones de revisión:** 6 meses sin publicaciones ni correcciones; incidencia bloqueante sin respuesta; fallo reproducible en la matriz de escaneo; necesidad de un formato no soportado.

### ADR-004 — Constructores de payload puros y unión discriminada por tipo

**Estado:** Aceptado · **Fecha:** 14/12/2026 · **Ámbito:** Dominio QR

- **Contexto:** siete formatos con reglas de escape y normalización distintas; el renderizador no debe conocer campos de formulario.
- **Problema:** modelar entradas y contenidos sin acoplar el dominio a React, a la UI o a la librería de render, y sin permitir payloads inválidos.
- **Decisión:** `QrInput` como unión discriminada por `type`; constructores puros `buildPayload(input): QrContent`; `QrContent` con `type` y `payload` opaco; registro `qr-types.ts` que asocia etiqueta, icono, esquema y constructor. Sin `class`, sin herencia, sin genéricos innecesarios. Los constructores de URL, WiFi y vCard implementan literalmente D-04, D-03 y D-02 (8.8.1–8.8.3).
- **Alternativas consideradas:** (a) una interfaz `QrGenerator` con una clase por tipo; (b) un `switch` disperso en componentes; (c) un único formulario con campos opcionales; (d) serialización genérica de objetos a `clave=valor`.
- **Motivos:** el compilador obliga a cubrir todos los tipos; los constructores se prueban sin DOM; el renderizador recibe solo una cadena; añadir un tipo futuro es una rama nueva y un esquema, no una refactorización.
- **Consecuencias:** hay un archivo por tipo (siete archivos pequeños); el registro debe mantenerse sincronizado con la unión; los payloads no se pueden reconstruir desde `QrContent` (no se guardan los campos), lo cual es deliberado.
- **Riesgos:** duplicación de reglas entre esquema y constructor; mitigación: el esquema valida y normaliza, el constructor solo serializa, y una prueba comprueba la coherencia para cada tipo.
- **Condiciones de revisión:** un tipo de QR que requiera estructura binaria o multi-parte (por ejemplo, varios contactos) rompería el modelo de una tarjeta por QR.

### ADR-005 — Zod como única fuente de validación y de tipos

**Estado:** Aceptado · **Fecha:** 14/12/2026 · **Ámbito:** Validación

- **Contexto:** las reglas del PRD son numéricas y específicas (longitudes, formatos, enums) y deben mostrarse como errores de campo accesibles.
- **Problema:** evitar dos verdades (tipos escritos a mano y validación aparte) y errores inconsistentes entre formulario y generación.
- **Decisión:** un esquema zod por tipo; tipos de formulario con `z.infer`; `zodResolver` con React Hook Form; mensajes en español definidos en el esquema; las reglas que no son de forma (capacidad, contraste, archivo) viven en funciones puras del dominio con sus propios errores.
- **Alternativas consideradas:** `valibot` (menor bundle, no instalado); `yup` (peor inferencia); validación manual (duplicación y deriva); validación solo en el backend (no existe).
- **Motivos:** ya está instalado; inferencia completa; integración directa con RHF; mensajes por campo; una sola lectura para entender las reglas.
- **Consecuencias:** zod viaja en el bundle del cliente (se mide); los esquemas deben mantenerse alineados con el PRD; los mensajes son parte del código y requieren revisión de copy.
- **Riesgos:** que alguien añada una comprobación solo en el componente; mitigación: la revisión de código rechaza validaciones fuera de `domain/schemas`.
- **Condiciones de revisión:** el peso de zod compromete el presupuesto de JS y una alternativa ofrece la misma ergonomía.

### ADR-006 — Estado local con `useReducer` + React Hook Form, sin librería global

**Estado:** Aceptado · **Fecha:** 14/12/2026 · **Ámbito:** UI y estado

- **Contexto:** hay siete borradores, estilo, logo, estado de vista previa y estado de exportación, todos dentro de un único feature.
- **Problema:** compartir estado entre formulario, panel de estilo, vista previa y barra de descarga sin introducir una segunda fuente de verdad ni un contenedor global.
- **Decisión:** `useReducer` con acciones tipadas y un contexto limitado al subárbol del generador; React Hook Form para el formulario activo; borradores guardados al cambiar de tipo y restaurados con `reset()`; `@tanstack/react-query` y `zustand` no se usan en la Fase 1.
- **Alternativas consideradas:** `zustand` global; Context + `useState` múltiple; XState; estado en la URL; estado en `sessionStorage` (prohibido).
- **Motivos:** transiciones explícitas y comprobables; un solo lugar donde el estado cambia; fácil de probar sin DOM; cero dependencias nuevas; coherente con «una sola pantalla».
- **Consecuencias:** hay que mantener acciones y reducers sincronizados con los tipos; el contexto no debe filtrarse fuera del feature; RHF y el reducer conviven (el formulario es la fuente de los campos, el reducer de los borradores y del resto).
- **Riesgos:** duplicar el estado del formulario en el reducer; mitigación: el reducer guarda un *snapshot* solo al cambiar de tipo, no en cada pulsación.
- **Condiciones de revisión:** aparición de estado compartido entre rutas o de estado remoto; entonces `@tanstack/react-query` para el servidor y, solo si se justifica, un store.

### ADR-007 — SVG canónico, PNG rasterizado y PDF vectorial

**Estado:** Aceptado · **Fecha:** 14/12/2026 · **Ámbito:** Exportación

- **Contexto:** el PRD exige tres formatos, paridad con la vista previa (FR-032) y calidad de impresión (FR-029).
- **Problema:** garantizar que los tres archivos representan el mismo QR y que el PDF es vectorial, sin duplicar la lógica de estilo.
- **Decisión:** el renderizador produce una única cadena SVG canónica; la vista previa y el SVG descargado usan esa cadena; el PNG se rasteriza desde el mismo renderizador al tamaño pedido; el PDF se construye con `jspdf` + `svg2pdf.js` insertando el SVG como vectores, en una página con el QR centrado al tamaño físico elegido.
- **Alternativas consideradas:** (a) PDF desde PNG (rasteriza, incumple FR-029); (b) PDF dibujado a mano con primitivas de jsPDF (duplica el estilo y se desincroniza); (c) `pdf-lib` (sin publicación desde 2022, no convierte SVG); (d) captura del DOM con `html2canvas` (rasteriza y depende del layout).
- **Motivos:** una sola fuente de verdad visual; paridad verificable comparando geometría; PDF vectorial; dependencias con licencia MIT y `peer` compatible (`svg2pdf.js@2.9.0` con `jspdf` 2/3/4).
- **Consecuencias:** el SVG debe ser autocontenido (logo como `data:` URI); `svg2pdf.js` añade un chunk pesado que se carga solo al pedir PDF; el tamaño físico del PDF queda definido por D-01: ancho total del símbolo con zona de silencio incluida, cuadrado, centrado en A4 y a escala 100 % (8.7.1).
- **Riesgos:** que `svg2pdf.js` no soporte alguna característica del SVG generado (máscaras, filtros); mitigación: restringir el SVG a formas y rutas, y probar los tres formatos antes de habilitarlos.
- **Condiciones de revisión:** el PDF no abre o no imprime correctamente en la matriz de QA; o el peso del chunk hace inviable el presupuesto.

### ADR-008 — Procesamiento de logotipos en el navegador con validación por firma

**Estado:** Aceptado · **Fecha:** 14/12/2026 · **Ámbito:** Seguridad de archivos

- **Contexto:** el usuario puede subir una imagen que se incrusta en el QR; un archivo malicioso o desproporcionado puede romper la página o el QR.
- **Problema:** aceptar solo imágenes seguras y con un tamaño que no comprometa la legibilidad, sin enviar el archivo a ningún servidor.
- **Decisión:** validar MIME declarado **y** firma de bytes; rechazar SVG y GIF; límites de 1 MB (1 048 576 bytes) y 1024 × 1024; decodificar con `createImageBitmap` (o `Image`); recodificar en canvas a PNG `data:` URI; limitar el área al 20 % y forzar ECC H; liberar canvas y URLs temporales.
- **Alternativas consideradas:** confiar en la extensión (inseguro); aceptar SVG (riesgo de scripts); subir a un servicio de imágenes (prohibido: rompe la privacidad y no existe backend); no permitir logotipos (incumple el alcance).
- **Motivos:** la recodificación elimina metadatos y contenido no esperado; la firma detecta extensiones falsas; los límites protegen memoria y legibilidad; todo ocurre sin red.
- **Consecuencias:** se pierde la transparencia original si el canvas la aplana (se decide el fondo del QR); los navegadores sin `createImageBitmap` requieren la alternativa con `Image`; la imagen final se guarda como PNG en memoria.
- **Riesgos:** bombas de descompresión dentro de los límites de peso (mitigado por el límite de dimensiones); diferencias de decodificación entre navegadores.
- **Condiciones de revisión:** el PRD admite nuevos formatos o tamaños, o se detecta un caso de archivo que pase la validación y rompa el render.

### ADR-009 — Vitest y Testing Library; Playwright reservado a humanos/CI; escaneo físico obligatorio

**Estado:** Aceptado · **Fecha:** 14/12/2026 · **Ámbito:** Calidad

- **Contexto:** la corrección del payload y del escape es crítica; la legibilidad real solo se comprueba con lectores físicos; los agentes tienen prohibido ejecutar Playwright.
- **Problema:** maximizar la confianza por unidad de esfuerzo sin crear una suite frágil ni automatizar lo que no se puede automatizar de forma fiable.
- **Decisión:** Vitest 4 + Testing Library + jsdom para dominio y componentes; axe para accesibilidad; pruebas de paridad de exportación sobre las cadenas SVG y las dimensiones de PNG; Playwright configurado para CI y ejecución humana (nunca por agentes); matriz de escaneo del PRD 7.2 como puerta de salida; cobertura objetivo ≥ 90 % en `domain/` y ≥ 70 % global.
- **Alternativas consideradas:** solo E2E (lento y frágil); solo unitarias (no cubre integración de formularios); *snapshot* visual de píxeles (ruidoso, dependiente de fuentes); pruebas de contrato sin backend (imposibles hoy).
- **Motivos:** el dominio puro concentra el riesgo y se prueba rápido; jsdom cubre la accesibilidad estructural; el escaneo físico es la única prueba real de legibilidad; el coste de Playwright no se paga en cada commit.
- **Consecuencias:** no se detectan regresiones de layout sin revisión manual; el dominio debe permanecer libre de DOM para que las pruebas sigan siendo rápidas; la cobertura no se mide como fin.
- **Riesgos:** que la suite de componentes dependa de detalles de implementación; mitigación: probar por rol y texto visible, no por clases.
- **Condiciones de revisión:** se adopta un decodificador WASM fiable en CI; o el producto crece a varias rutas y el E2E pasa a ser obligatorio en cada PR.

### ADR-010 — Hosting estático en CDN con configuración en build-time

**Estado:** Aceptado · **Fecha:** 14/12/2026 · **Ámbito:** Despliegue

- **Contexto:** el artefacto es estático y no hay backend; el dominio y el proveedor no están cerrados.
- **Problema:** elegir un despliegue con *previews*, HTTPS, CDN y cabeceras, sin introducir infraestructura que nadie va a operar.
- **Decisión:** publicar `out/` en Vercel como opción primaria (alternativas equivalentes: Cloudflare Pages, Netlify); configuración por variables `NEXT_PUBLIC_*` validadas en build; cabeceras y redirecciones en el host; *previews* por PR con `noindex`; sin entorno *staging* permanente.
- **Alternativas consideradas:** servidor Node propio (complejidad y coste injustificados); S3 + CloudFront (más configuración para el mismo resultado); Docker/Kubernetes (prohibido por P-11); GitHub Pages (limitaciones de cabeceras y de rutas).
- **Motivos:** despliegue reproducible, rollback por artefacto, HTTPS y CDN gestionados, *previews* sin coste operativo, portabilidad del artefacto.
- **Consecuencias:** cambiar de host implica replicar cabeceras y variables; no hay lógica en el borde; el contenido cambia solo al reconstruir.
- **Riesgos:** dependencia del proveedor; mitigación: el artefacto es estándar y las cabeceras están versionadas en el repositorio cuando el host lo permite.
- **Condiciones de revisión:** el dominio o la red publicitaria imponen otro proveedor; o aparece un requisito de ejecución en el borde.

### ADR-011 — Contrato REST/OpenAPI 3.1 y frontera HTTP propia para el backend futuro

**Estado:** Aceptado · **Fecha:** 14/12/2026 · **Ámbito:** Integración futura

- **Contexto:** el backend será independiente, con su propio stack y posiblemente otro lenguaje (C-03). La Fase 1 no tiene endpoints.
- **Problema:** definir una integración que no obligue a reescribir el frontend ni acople el contrato a Next.js, sin construir abstracciones hoy.
- **Decisión:** REST/JSON sobre HTTPS con prefijo `/v1`, documentado con OpenAPI 3.1, errores RFC 9457, cursor para listas, `Idempotency-Key` en `POST` con efectos, `X-Request-Id` para correlación y versionado por URL. En el frontend, un cliente `fetch` tipado (validación zod de respuestas) en `lib/api/client.ts` cuando exista el primer endpoint; los componentes nunca hacen `fetch` directo; prohibido usar Server Actions o Route Handlers como única frontera.
- **Alternativas consideradas:** GraphQL (complejidad innecesaria); tRPC (acopla a TypeScript y al monorepo); gRPC-web (herramientas extra); Server Actions (contrato no reutilizable); SDK generado propietario (coste de generación y versionado).
- **Motivos:** HTTP/JSON es consumible por cualquier cliente y lenguaje; OpenAPI permite validación y documentación; RFC 9457 da errores uniformes; el cliente tipado aísla la UI del transporte.
- **Consecuencias:** hay que mantener el contrato y su documentación; la validación de respuestas añade código; en la Fase 1 la variable `API_BASE_URL` existe sin uso.
- **Riesgos:** divergencia entre contrato y backend; mitigación: pruebas de contrato y revisión conjunta de cambios incompatibles.
- **Condiciones de revisión:** el backend adopta otro estilo por una razón fuerte (por ejemplo, federación GraphQL) y se documenta el cambio con un nuevo ADR.

### ADR-012 — Analítica sin cookies con parámetros cerrados y publicidad diferida y condicionada

**Estado:** Aceptado · **Fecha:** 14/12/2026 · **Ámbito:** Medición y monetización

- **Contexto:** el modelo depende de publicidad y SEO; la privacidad prohíbe cualquier dato del QR; los terceros afectan a CWV.
- **Problema:** medir el embudo y sostener el negocio sin comprometer privacidad, rendimiento ni estabilidad visual.
- **Decisión:** analítica sin cookies (Plausible como opción primaria) detrás de un adaptador tipado con seis eventos y parámetros permitidos; publicidad AdSense en un `AdSlot` aislado, con etiqueta «Publicidad», altura reservada, carga diferida, consentimiento cuando aplique y activación por build flag; el sitio funciona sin anuncios ni analítica.
- **Alternativas consideradas:** GA4 (cookies y consentimiento desde el primer día); Umami autoalojado (requiere servidor); Ezoic/Mediavine (umbrales de tráfico); publicidad propia (inventario y operación inexistentes).
- **Motivos:** la analítica sin cookies reduce fricción legal y peso; la lista cerrada impide fugas accidentales del payload; el aislamiento de anuncios protege CLS e INP; la degradación limpia cumple PRD 3.12 y 5.6.
- **Consecuencias:** menos datos de atribución que GA4; dependencia de la aprobación de AdSense; necesidad de mantener la CSP y `ads.txt`; el consentimiento puede reducir ingresos en algunas jurisdicciones.
- **Riesgos:** que un cambio de proveedor añada cookies sin revisar la política; mitigación: el adaptador es el único punto de integración y su lista de parámetros está tipada.
- **Condiciones de revisión:** un requisito legal exige consentimiento para toda analítica; o el rendimiento con anuncios incumple NFR-003/NFR-014 de forma sostenida.

### ADR-013 — Renderizador y exportadores en chunks diferidos con presupuesto de JS

**Estado:** Aceptado · **Fecha:** 14/12/2026 · **Ámbito:** Rendimiento

- **Contexto:** NFR-006 fija ≤ 250 kB gzip de JS inicial; el renderizador QR y el stack de PDF son las dependencias más pesadas y solo se necesitan al generar o exportar.
- **Problema:** cumplir el presupuesto sin degradar la experiencia de generación.
- **Decisión:** `import()` dinámico de `qr-code-styling` al primer render y de `jspdf`/`svg2pdf.js` al elegir PDF; los módulos de exportación no se importan estáticamente desde componentes; indicador de carga solo si la operación supera 150 ms; *debounce* de 100 ms en la vista previa; medición del bundle en cada build.
- **Alternativas consideradas:** importación estática (incumple el presupuesto); Web Worker para codificar (complejidad y copia de datos, sin necesidad medida); cargar el PDF al inicio (peor LCP); precargar todo tras `load` (compite con la interacción).
- **Motivos:** la mayor parte de los usuarios nunca descarga PDF; diferir reduce el tiempo hasta la interactividad sin perder funcionalidad; el coste se paga solo cuando se usa.
- **Consecuencias:** el primer render tiene una latencia adicional de carga de chunk; hay que manejar el estado de carga; el chunk de PDF puede superar los 200 kB y debe medirse.
- **Riesgos:** que un import estático accidental vuelva a inflar el bundle inicial; mitigación: revisión del informe de build y una comprobación en CI del tamaño de los chunks.
- **Condiciones de revisión:** el presupuesto se incumple por causas distintas; o la latencia del primer render supera el objetivo de 500 ms p95 de forma reproducible (entonces se evalúa un Worker).

---

## 15. Matriz de decisión tecnológica

Convención de confianza: **Alta** = decisión respaldada por requisitos, pruebas o verificación directa; **Media** = decisión razonable con dependencia de validación pendiente; **Baja** = decisión provisional que probablemente cambie con datos.

| Área | Candidatos | Criterios principales | Selección | Justificación | Trade-offs | Confianza |
| --- | --- | --- | --- | --- | --- | --- |
| Framework de aplicación | Next.js 16.5.1 · Astro · Vite SPA · Remix | C-01, SEO, isla interactiva, ecosistema | **Next.js 16.5.1 (App Router)** | Único permitido y ya instalado; SEO estático y RSC resuelven el caso sin añadir nada | Mayor superficie de framework que un SPA mínimo | Alta |
| Estrategia de render | SSR · SSG con `output: 'export'` · SPA · ISR | Sin backend, SEO, disponibilidad, coste | **SSG estático** | Convierte la ausencia de backend en garantía de build; CDN y coste mínimo | Sin cabeceras propias ni ISR; `'unsafe-inline'` en CSP | Alta |
| Renderizado de QR | `qr-code-styling` 1.9.2 · `qrcode` 1.5.4 · `qrcode-generator` · `react-qr-code` · render propio | Estilos, logo, ECC, SVG/PNG, local, licencia | **`qr-code-styling` 1.9.2 + adaptador** | Única opción local que cubre estilos, esquinas, logo y SVG/PNG | Dependencia con un mantenedor; margen en px | Media |
| PDF | `jspdf` 4.2.1 + `svg2pdf.js` 2.9.0 · `pdf-lib` · rasterizar PNG · dibujo manual | Vectorial, paridad, licencia, mantenimiento | **`jspdf` + `svg2pdf.js`** | PDF vectorial desde el SVG canónico; `peer` compatible verificado | Chunk pesado; subconjunto de SVG soportado | Media |
| Validación | `zod` 4.6.7 · `valibot` · `yup` · manual | Tipos inferidos, RHF, mensajes, instalado | **`zod` 4.6.7** | Ya instalado; inferencia y mensajes por campo | Peso en el bundle | Alta |
| Formularios | React Hook Form · estado controlado · Formik | Rendimiento, errores accesibles, instalado | **React Hook Form + zodResolver** | Instalado; evita re-render por tecla; foco y errores por campo | Dos fuentes de campos (RHF y borradores) que hay que coordinar | Alta |
| Estado | `useReducer` + contexto · `zustand` · XState · Context+`useState` | Alcance de una pantalla, transiciones explícitas, cero deps | **`useReducer` + contexto del feature** | Transiciones explícitas y testeables sin estado global | Más código de acciones que un store | Alta |
| Estilos y UI | Tailwind 4 + shadcn (`base-nova`, Base UI) · Radix · CSS Modules · otra librería | Design System existente, C-07 | **Tailwind 4 + shadcn/Base UI instalados** | Es el sistema del proyecto; no se introduce una segunda librería de primitivas | Dependencia de Base UI y de las versiones fijadas | Alta |
| Archivos de logotipo | Validación por firma + canvas · confiar en MIME · subir a servicio | Seguridad, privacidad, simplicidad | **Firma + canvas local** | Sin red y neutraliza contenido inesperado | Limitado a PNG/JPEG/WebP | Alta |
| Analítica | Plausible · Umami · GA4 · Vercel Analytics | Sin cookies, eventos, coste, privacidad | **Plausible detrás de adaptador** | Sin cookies y sin servidor propio; cambio de proveedor localizado | Menos atribución que GA4; supuesto legal | Media |
| Publicidad | AdSense · Ezoic/Mediavine · sin publicidad | Modelo del PRD, CWV, elegibilidad | **AdSense diferido y condicionado** | Opción prevista por el PRD; integrable en estático | Aprobación y CSP dependientes del proveedor | Media |
| Pruebas de dominio y componentes | Vitest 4 + Testing Library · Jest · solo E2E | Velocidad, jsdom, instalado | **Vitest 4 + Testing Library** | Instalado y compatible con el stack | No cubre navegador real | Alta |
| E2E | Playwright · Cypress · manual | Cobertura real, coste, restricción de agentes | **Playwright en CI/humano** | Es el estándar del ecosistema y cubre WebKit/Safari | Prohibido para agentes; se ejecuta en hitos | Media |
| Hosting | Vercel · Cloudflare Pages · Netlify · S3+CloudFront | Previews, cabeceras, coste, portabilidad | **Vercel (artefacto portable)** | Integración nativa y previews sin operación | Dependencia del proveedor | Media |
| Monitoreo de errores | `@sentry/browser` · `@sentry/nextjs` · Rollbar · ninguno | PII, independencia del framework, coste | **`@sentry/browser` con scrubbing** | No acopla el monitoreo a Next.js; control explícito de PII | Integración manual con el ciclo de build | Media |
| Contrato de API futura | REST + OpenAPI 3.1 · GraphQL · tRPC · Server Actions | C-03, lenguaje independiente, documentación | **REST + OpenAPI 3.1** | Consumible por cualquier stack; validable y documentable | Sin generación de tipos automática al inicio | Alta |
| Configuración | `NEXT_PUBLIC_*` + zod en build · runtime · servicio de flags | Estático, seguridad, simplicidad | **Build-time validado con zod** | No hay secretos posibles en estático; falla en build | Requiere rebuild para cambiar un valor | Alta |

---

## 16. Fases de implementación

Sin fechas ni duraciones: la capacidad del equipo no está determinada. El orden es secuencial; cada fase tiene una puerta de salida verificable y no se solapa con la siguiente salvo donde se indique.

| # | Fase | Objetivo técnico | Entregables principales | Depende de | Criterio de finalización | ADR |
| --- | --- | --- | --- | --- | --- | --- |
| F1 | Fundamentos técnicos | Dejar el repositorio listo para implementar sin decisiones abiertas | `output: 'export'` configurado; `lib/config.ts` con zod; estructura de carpetas definida y materializada a medida que se escribe código; `components/ads` y `lib/analytics` esbozados; despliegue de preview funcionando; lint/format/typecheck/test en verde | PRD aprobado | `next build` produce `out/` desplegado en preview con `noindex`; `npm run lint`, `format:check`, `typecheck` y `test:run` pasan | ADR-001, ADR-010, ADR-013 |
| F2 | Dominio QR y payloads | Implementar los siete payloads con reglas y errores propios | `domain/types.ts`, registro de tipos, siete constructores, esquemas zod, capacidad, contraste, nombres de archivo y pruebas unitarias exhaustivas | F1 | Pruebas de dominio en verde con casos límite, escapes, emojis y capacidad; casos aprobados de URL (D-04), WiFi (D-03) y vCard 3.0 (D-02) cubiertos por pruebas de tabla; ningún módulo de `domain/` importa React ni la librería QR | ADR-004, ADR-005 |
| F3 | Formularios y validación | Conectar el dominio con la UI accesible | Selector de tipo, siete formularios, errores por campo, foco al primer error, conservación de borradores, región `aria-live` | F2 | Un usuario puede completar los siete tipos con teclado; los errores se anuncian; cambiar de tipo conserva lo escrito (FR-001 a FR-012) | ADR-005, ADR-006 |
| F4 | Personalización y vista previa | Renderizar y estilizar con protección de legibilidad | Adaptador del renderizador, cálculo de margen en módulos, colores y presets, patrones, esquinas, contraste con aviso y bloqueo, logotipo validado, vista previa y estado «desactualizado» | F2, F3 | Vista previa ≤ 200 ms; estilos aplicados de forma consistente; contraste bloquea descargas; logo ≤ 20 % con ECC H (FR-013 a FR-026) | ADR-003, ADR-007, ADR-008 |
| F5 | Exportación y descarga | Producir PNG, SVG y PDF con paridad | Exportadores, nombres de archivo, descarga por Blob, confirmación y reintento, prueba de paridad | F4 | Los tres formatos abren, decodifican e imprimen; el PDF es vectorial y respeta la geometría de D-01 (40/60/100 mm de ancho total con zona de silencio, cuadrado, centrado en A4, escala 100 %); la paridad geometría/color/margen se verifica (FR-027 a FR-032) | ADR-007 |
| F6 | Responsive y accesibilidad | Asegurar el flujo en 390/768/1440 y WCAG 2.2 AA | Layouts por breakpoint, barra fija de descarga, foco visible, etiquetas y ayudas, revisión con axe y lector de pantalla | F3, F4, F5 | Sin scroll horizontal; flujo completo por teclado; auditoría AA sin excepciones críticas (FR-033, NFR-008) | ADR-006, ADR-009 |
| F7 | SEO, analítica y publicidad | Preparar adquisición y monetización sin degradar el producto | Metadatos, canonical, sitemap, robots, JSON-LD, FAQ, adaptador de analítica con los seis eventos, dos `AdSlot`, consentimiento y CSP definitiva | F1, F5 | Validadores de SEO en verde; eventos verificados sin payload; anuncios etiquetados, diferidos y sin CLS; el sitio funciona con bloqueador (FR-034 a FR-037, NFR-014) | ADR-012, ADR-001 |
| F8 | Pruebas, rendimiento y producción | Demostrar que el MVP está listo | Matriz de escaneo completada, regresión funcional, medición de CWV y del bundle, monitoreo de errores activo, política de privacidad, checklist del PRD 10 | F1 a F7 | Puertas de salida del PRD 7.6 cumplidas o con excepción documentada; presupuesto de JS medido y dentro de objetivo | ADR-009, ADR-010, ADR-013 |

Correspondencia con los hitos del PRD: F1–F2 cubren M1–M2, F3–F5 cubren M2–M4, F6 cubre M5, F7 cubre M6 y F8 cubre M7. La diferencia es de granularidad técnica, no de alcance: no se añade ninguna funcionalidad que el PRD no contemple.

Reglas de secuencia:

- No se empieza F4 sin el dominio (F2) probado: el renderizador nunca debe ser el lugar donde se descubre un error de payload.
- No se habilita publicidad (F7) antes de que el flujo completo (F5, F6) esté estable, para no atribuir problemas de terceros a la aplicación.
- La matriz de escaneo se ejecuta en F4 (estilos) y se repite en F8 (regresión); un estilo que falla se retira, no se documenta como limitación.

---

## 17. Deuda técnica y evolución futura

### 17.1. Simplificaciones aceptadas del MVP

| ID | Simplificación | Por qué es aceptable | Coste |
| --- | --- | --- | --- |
| DT-01 | Sin Web Worker para codificar | La generación es rápida para los límites del PRD y no se ha medido bloqueo perceptible | Si el dispositivo es lento, la UI puede perder fluidez en payloads grandes |
| DT-02 | Sin internacionalización | El PRD fija la interfaz en español | Textos incrustados; traducir exigirá extraerlos |
| DT-03 | Sin persistencia del trabajo | Requisito de privacidad, no solo simplificación | Pérdida al recargar (R-13) |
| DT-04 | PDF en una página con medida fija | Cubre el caso de uso de imprimir y compartir | No permite composición avanzada ni varias páginas |
| DT-05 | Sin decodificador automático en CI | No hay una herramienta validada en el stack | La verificación depende de la matriz física |
| DT-06 | Presets de color definidos en el dominio | Evita un editor de temas y mantiene la legibilidad | Añadir presets requiere pasar la matriz de escaneo |
| DT-07 | Sin CMS | Una sola página con contenido versionado | Editar contenido exige un despliegue |
| DT-08 | Un solo feature | Es el único dominio del producto | La estructura debe revisarse al añadir el segundo |
| DT-09 | `API_BASE_URL` sin uso | Documenta la frontera futura | Una variable muerta que hay que explicar en el onboarding |
| DT-10 | CSP con `'unsafe-inline'` | La exportación estática no permite *nonces* | Menor protección ante XSS inyectado por terceros |

Todas se registran como deuda consciente: no son defectos ocultos ni omisiones accidentales.

### 17.2. Decisiones difíciles de revertir

| Decisión | Por qué es costosa de revertir | Señal de que debe revisarse |
| --- | --- | --- |
| Exportación estática (`output: 'export'`) | Cambiar a SSR implica reconsiderar cabeceras, caché, despliegue y CSP | Necesidad de contenido dinámico, sesión en el mismo origen o *nonces* |
| Payload como cadena opaca | Cambiar a estructuras requiere tocar constructores, renderizador y pruebas | Necesidad de QR multi-parte o de reeditarlos desde el servidor |
| Contrato REST `/v1` | Cambiar de estilo afecta a todos los clientes futuros | Adopción de GraphQL u otro paradigma con justificación |
| vCard 3.0 | Cambiar de versión altera la compatibilidad con lectores | Evidencia de que 4.0 mejora la lectura sin romper dispositivos |
| Sin persistencia | Cambiar el modelo de privacidad exige política, consentimiento y diseño | QR dinámicos o cuentas (producto nuevo) |
| Dependencia de `qr-code-styling` | Aunque aislada, define la estética disponible | Fallo de mantenimiento o de la matriz de escaneo |

### 17.3. Áreas que deben permanecer extensibles

- **Registro de tipos QR** (`qr-types.ts`): añadir un tipo debe ser un archivo de payload, un esquema y una entrada de registro, sin tocar el renderizador.
- **Interfaz `QrRenderer`**: sustituir la librería sin cambiar el dominio ni la UI.
- **Adaptador de analítica**: cambiar de proveedor en un archivo.
- **`AdSlot`**: cambiar de red publicitaria o desactivarla sin tocar el generador.
- **`lib/api/client.ts`**: punto único de entrada del backend futuro.
- **Presets y estilos**: añadir un patrón aprobado no debe requerir cambios en la máquina de estados.

### 17.4. Cuándo se justificaría una arquitectura más avanzada

| Escenario | Cambio justificado | Cambio **no** justificado |
| --- | --- | --- |
| El tráfico crece y el CDN no basta | Nada: el CDN escala | Reescribir en otro framework |
| Se añaden cuentas e historial | Backend + autenticación + base de datos (nuevo PRD) | Meter autenticación en Next.js estático |
| Se añaden QR dinámicos | Backend con redirección y métricas | Generar el QR en el servidor |
| Se añaden diez idiomas | Extracción de textos y rutas localizadas | Librería de i18n con carga dinámica prematura |
| La generación bloquea la UI de forma medible | Web Worker | Micro-frontends o SSR |
| Varios equipos trabajan en paralelo | Módulos con contratos explícitos (Modulith o monorepo) | Microservicios |

---

## 18. Preguntas abiertas y supuestos

### 18.1. Preguntas abiertas

| ID | Pregunta | Impacto técnico | Responsable / momento |
| --- | --- | --- | --- |
| Q-01 | ~~¿La medida del PDF (40/60/100 mm) corresponde al ancho total del símbolo **incluida** la zona de silencio, sobre página A4?~~ | **Cerrada por D-01** (14/12/2026) | Producto/Diseño, antes de F5 |
| Q-02 | ¿Cuál es el tamaño de PDF por defecto? (PRD propone 60 mm) | Valor inicial del selector | Producto, antes de F5 |
| Q-03 | ¿Qué herramienta de analítica se contrata y qué retención tendrá? (VD-07) | Adaptador y política de privacidad | Producto/Técnico, antes de F7 |
| Q-04 | ¿Qué jurisdicciones obligan a consentimiento y con qué CMP? (VD-08) | Orden de carga de scripts y textos legales | Legal, antes de F7 |
| Q-05 | ¿Se aprueba AdSense y con qué formatos y tamaños? (VD-09) | Número y medidas de slots | Negocio, antes de F7 |
| Q-06 | ~~¿Se confirma vCard 3.0 y los modos WiFi WPA/WEP/abierta? (VD-03, VD-04)~~ | **Cerrada por D-02 y D-03** (14/12/2026) | Producto, antes de F2 |
| Q-07 | ~~¿Se acepta `https://` implícito en URLs sin esquema?~~ | **Cerrada por D-04** (14/12/2026) | Producto, antes de F2 |
| Q-08 | ¿Matriz definitiva de navegadores y dispositivos? (NFR-007) | Pruebas y soporte declarado | Producto/Técnico, antes de F6 |
| Q-09 | ¿Se adopta un decodificador WASM en CI y cuál? | Automatización de la verificación de payloads | Técnico, durante F2/F8 |
| Q-10 | ¿Proveedor de hosting y dominio definitivos? (D-05) | Cabeceras, previews y canonical | Negocio, antes de F1 |
| Q-11 | ¿Se autoriza Sentry u otro proveedor de errores con su acuerdo de tratamiento de datos? | Monitoreo y política de privacidad | Producto/Legal, antes de F8 |
| Q-12 | ¿Ubicación exacta de los dos slots publicitarios? | Layout y CLS | Diseño, antes de F7 |
| Q-13 | ¿Se valida la longitud exacta de la clave WEP (5/13 ASCII o 10/26 hexadecimales) o basta con «no vacía y ≤ 63»? | Validación del campo contraseña en WEP | Producto/Técnico, antes de F2 |

Ninguna pregunta abierta bloquea el inicio de F1–F2. Q-06 y Q-07 quedaron cerradas el 14/12/2026 (D-02, D-03 y D-04); Q-13 es la única duda residual de payload y se resuelve con la regla actual (contraseña no vacía y ≤ 63 caracteres) hasta que Producto decida si se endurece.

### 18.2. Supuestos técnicos

| ID | Supuesto | Verificación |
| --- | --- | --- |
| S-08 | ~~La medida del PDF se interpreta como el ancho del símbolo incluida la zona de silencio, centrado en A4~~ | **Resuelto por D-01**; verificación de impresión en F5 |
| S-09 | El contraste se calcula con la fórmula WCAG 2.x sobre los colores efectivos del QR (no sobre el texto) | Pruebas unitarias de `contrast.ts` en F2 |
| S-10 | La conversión módulos → píxeles reproduce la zona de silencio exacta en el SVG | Medición del SVG en F4 |
| S-11 | `svg2pdf.js@2.9.0` convierte correctamente el subconjunto de SVG que genera el renderizador | Prueba de apertura e impresión en F5 |
| S-12 | El presupuesto de 250 kB gzip es alcanzable con la isla mínima y los chunks diferidos | Informe de build en F1 y F8 |
| S-13 | La analítica sin cookies no requiere consentimiento previo en las jurisdicciones objetivo | Q-04 (legal) |
| S-14 | Los scripts de AdSense pueden cargarse de forma diferida sin incumplir sus políticas vigentes | Documentación del proveedor en F7 |
| S-15 | El texto de 1000 caracteres más un logotipo cabe en H en la mayoría de los casos; cuando no, el bloqueo por capacidad es aceptable | Pruebas de capacidad en F2 |
| S-16 | El usuario imprime el PDF sin «ajustar a página», de modo que la escala 100 % se respeta en papel | Instrucción visible en la interfaz y prueba de impresión en F5 |

Los supuestos no son decisiones: si una verificación falla, se actualiza el documento y el ADR correspondiente antes de continuar.

### 18.3. Decisiones aprobadas que cierran preguntas (14/12/2026)

Estas decisiones son **vinculantes** para la Fase 1. No se modifican de forma unilateral: cualquier cambio exige documentar el motivo, evaluar su impacto y solicitar aprobación antes de implementarlo.

| ID | Cierra | Decisión aprobada | Dónde se aplica |
| --- | --- | --- | --- |
| D-01 | Q-01, S-08 | Tamaños de PDF 40/60/100 mm; la medida es el **ancho total del símbolo incluida la zona de silencio** (≥ 4 módulos por lado); cuadrado y sin deformación; centrado en A4; escala 100 % (sin ajuste automático); contraste y legibilidad garantizados para impresión | 8.7.1, C-10, 5.6.1, ADR-007, F5 |
| D-02 | Q-06 (vCard) | vCard **3.0** con `BEGIN:VCARD` / `VERSION:3.0` / `END:VCARD`; campos nombre y apellido, organización, teléfono, correo, sitio web, dirección y cargo; UTF-8; escape de especiales, comas, punto y coma y saltos de línea; opcionales vacíos permitidos; solo se emiten campos con valor; compatibilidad Android/iOS | 8.3, 8.8, 8.8.3, 10.3, ADR-004, F2 |
| D-03 | Q-06 (WiFi) | Formato estándar WiFi; `WPA`/`WPA2`/`WPA3` → identificador `WPA`; `WEP` admitido como compatibilidad heredada; `OPEN` sin contraseña; campos SSID, seguridad, contraseña y red oculta; validación según el tipo; escape de SSID y contraseña; la contraseña nunca se registra en logs; compatibilidad Android/iOS | 8.3, 8.8, 8.8.2, 10.3, 10.4, F2 |
| D-04 | Q-07 | Normalización de URL: se conserva `https://` o `http://`; se antepone `https://` si falta esquema; se valida el resultado; no se modifican ruta, parámetros ni fragmento; se rechazan `javascript:` y `data:` (y demás esquemas no http/https) | 8.3, 8.8, 8.8.1, 10.3, F2 |

Criterios generales asociados a estas decisiones (aplican a toda la Fase 1):

- Los procesos de generación de payload, codificación QR y exportación PDF permanecen separados (ADR-004, ADR-007).
- Los datos se validan **antes** de generar cada código; no se produce un payload inválido o incompleto.
- Todo QR generado debe poder escanearse; la matriz de escaneo en Android e iOS es la puerta de salida (F4, F8).
- Los tamaños físicos definidos se respetan al exportar.
- Las decisiones y los casos de validación se documentan; esta sección y 8.8.1–8.8.3 son esa documentación.

---

## 19. Referencias técnicas

Fuentes consultadas el **14/12/2026**. Las marcadas como «verificado» se comprobaron directamente mediante el registro de npm o la API de GitHub en esa fecha; las demás son documentación oficial que debe revalidarse al implementar.

| # | Fuente | Qué respalda | Verificación |
| --- | --- | --- | --- |
| R-01 | `https://nextjs.org/docs/app/guides/static-exports` | Funciones no disponibles con `output: 'export'` (Route Handlers dependientes de `Request`, Server Actions, cookies, ISR, `headers`, Image Optimization, middleware) y comportamiento de `next dev` | Consultada vía Context7; revalidar en la versión instalada |
| R-02 | `https://nextjs.org/docs/app/api-reference/config/next-config-js/output` | Configuración de salida estática | Documentación oficial |
| R-03 | `https://www.npmjs.com/package/qr-code-styling` | Versión `1.9.2`, licencia MIT, repositorio, API (`type`, `dotsOptions`, `cornersSquareOptions`, `cornersDotOptions`, `qrOptions.errorCorrectionLevel`, `image`, `margin`, `getRawData`) | **Verificado** por `npm view` y README del repositorio |
| R-04 | `https://github.com/kozakdenys/qr-code-styling` | Estado del proyecto: licencia MIT, actividad y 119 incidencias abiertas | **Verificado** vía API de GitHub |
| R-05 | `https://www.npmjs.com/package/jspdf` | Versión `4.2.1` y API de documento PDF | **Verificado** por `npm view` |
| R-06 | `https://www.npmjs.com/package/svg2pdf.js` | Versión `2.9.0` y `peerDependencies` con `jspdf` 2/3/4 | **Verificado** por `npm view` |
| R-07 | `https://www.npmjs.com/package/qrcode-generator` | Dependencia de `qr-code-styling` y uso para matriz/módulos | **Verificado** por `npm view` |
| R-08 | `https://www.npmjs.com/package/zod` | Versión `4.6.7` | **Verificado** por `npm view` |
| R-09 | `https://www.npmjs.com/package/next` | Versión `16.5.1` instalada en el proyecto | **Verificado** por `npm view` y `package.json` |
| R-10 | ISO/IEC 18004 (QR Code bar code symbology specification) | Zona de silencio mínima de 4 módulos, niveles de corrección de errores y capacidades de la versión 40 | Norma; cifras citadas del PRD y de tablas estándar |
| R-11 | `https://www.w3.org/TR/WCAG22/` | Fórmula de contraste y umbrales 4,5:1 / 3:1 | Documentación oficial |
| R-12 | `https://www.rfc-editor.org/rfc/rfc9457` | Formato de errores `application/problem+json` | Documentación oficial |
| R-13 | `https://www.rfc-editor.org/rfc/rfc2426` | vCard 3.0 y reglas de escape | Documentación oficial |
| R-14 | `https://spec.openapis.org/oas/v3.1.0.html` | OpenAPI 3.1 como contrato | Documentación oficial |
| R-15 | `https://www.rfc-editor.org/rfc/rfc9745` y `https://www.rfc-editor.org/rfc/rfc8594` | Cabeceras `Deprecation` y `Sunset` | Documentación oficial |
| R-16 | `https://developers.google.com/search/docs` | Requisitos de SEO técnico, datos estructurados y canonical | Documentación oficial; revalidar al lanzar |
| R-17 | `https://support.google.com/adsense` | Políticas, `ads.txt` y requisitos de consentimiento | Documentación oficial; cambia con frecuencia |
| R-18 | `https://plausible.io/docs` | Eventos personalizados y ausencia de cookies | Documentación oficial |
| R-19 | `https://docs.sentry.io/platforms/javascript/` | `sendDefaultPii`, `beforeSend`, control de PII | Documentación oficial |
| R-20 | `https://vercel.com/docs` y `https://developers.cloudflare.com/pages/` | Despliegue estático, cabeceras y previews | Documentación oficial |
| R-21 | `docs/GENERARUNQR-PRD-MVP-PHASE-1.md` | Requisitos, límites, eventos, ECC, tamaños y criterios de aceptación | Documento aprobado del repositorio |
| R-22 | `docs/design-system/` y `docs/prototype/` | Tokens, componentes y referencia visual | Documentos del repositorio |
| R-23 | `generarunqr-web/package.json` | Stack instalado y versiones | **Verificado** en el repositorio |

### 19.1. Afirmaciones no verificadas

Se marcan explícitamente para que ninguna se trate como hecho:

1. El tamaño real de los chunks de `qr-code-styling`, `jspdf` y `svg2pdf.js` gzip (no medido; solo se anticipa que son los más pesados).
2. La cobertura exacta de SVG que `svg2pdf.js@2.9.0` convierte sin pérdidas (se validará en F5).
3. El comportamiento de descarga de `Blob` en todas las versiones de iOS Safari (se validará en la matriz NFR-007).
4. La equivalencia exacta entre los patrones del dominio y las opciones de `qr-code-styling` (se fijará tras la matriz de escaneo).
5. La suficiencia de la analítica sin cookies para cumplir la normativa de todas las jurisdicciones objetivo (depende de Q-04).
6. Las políticas, límites y requisitos de AdSense y de Plausible en la fecha de lanzamiento.
7. La afirmación de que `sitemap.ts` y `robots.ts` se generan correctamente bajo `output: 'export'` en la versión instalada (se comprobará en el build de F1).

---

*Fin del documento.*

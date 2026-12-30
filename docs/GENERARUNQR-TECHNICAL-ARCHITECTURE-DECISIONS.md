# GenerarUnQR — Arquitectura Técnica y Decisiones (Todas las Fases: MVP Fase 1 + QR Dinámicos Fase 2)

| Campo | Valor |
| --- | --- |
| Producto | GenerarUnQR |
| Documento | Arquitectura Técnica y Decisiones (Technical Architecture & Decisions) — Documento Maestro |
| Fases cubiertas | **Fase 1:** MVP Estático (100 % cliente) · **Fase 2:** QR Dinámicos, Analítica con IP y Cuentas |
| Versión | 2.0 |
| Estado | Fase 1 aprobada para implementación (Q-01 a Q-13 cerradas, S-08, Q-06, Q-07) · Fase 2 aprobada para diseño e inicio técnico |
| Última actualización | 23/12/2026 |
| Archivo | `docs/03-technical/GENERARUNQR-TECHNICAL-ARCHITECTURE-DECISIONS.md` |
| Documentos de entrada | `docs/GENERARUNQR-PRD-MVP-PHASE-1.md` (PRD v1.0) · `docs/GENERARUNQR-PRD-DYNAMIC-PHASE-2.md` (PRD Fase 2) |
| Stack confirmado | **Fase 1:** Next.js 16.5.1 (estático) · **Fase 2:** Next.js + **NestJS** + **PostgreSQL (Prisma)** + **AWS Amplify** + **S3** |
| Autoridad sobre | Decisiones técnicas, estructura de código, contratos internos y API `/v1`, ADR, matriz tecnológica y secuencia de implementación |
| Sin autoridad sobre | Producto, alcance funcional, reglas de negocio, precios, tokens visuales y copy final |
| Audiencia | Desarrolladores, tech leads y agentes de codificación |

---

## 1. Información del documento y control de versiones

### 1.1. Historial de cambios

| Versión | Fecha | Descripción |
| --- | --- | --- |
| 1.0 | 14/12/2026 | Versión inicial. Fija la arquitectura de la Fase 1, selecciona tecnologías con alternativas evaluadas, define el modelo de dominio QR, el contrato para el backend futuro, 13 ADR, la matriz de decisión técnica y 8 fases de implementación sin fechas. |
| 1.1 | 14/12/2026 | Cierra Q-01/S-08 (tamaño de PDF como ancho total del símbolo, zona de silencio incluida, A4, escala 100 %), Q-06 (vCard 3.0 y mapeo de seguridad WiFi) y Q-07 (`https://` implícito y normalización de URL). Añade las decisiones aprobadas D-01 a D-04 en 18.3, concreta los formatos de payload en 8.8.1–8.8.3, las reglas de exportación PDF en 8.7 y los criterios de finalización de F2/F5. No cambia la arquitectura, el stack ni el alcance. |
| 2.0 | 23/12/2026 | Convierte el documento en la fuente maestra para **todas las fases** sin eliminar información previa de la Fase 1. Incorpora la arquitectura completa de la **Fase 2 (QR Dinámicos)** en la nueva **sección 20**: separación estricta Estático/Dinámico (sin conversión), backend en **NestJS**, base de datos **PostgreSQL + Prisma**, almacenamiento **Amazon S3**, despliegue unificado en **AWS Amplify**, flujo de redirección `GET /:slug` con caché no bloqueante, captura legal de **IP real y GeoIP**, **ADR-201 a ADR-210** y fases de implementación **D1 a D5**. |
| 2.1 | 30/12/2026 | Cierra Q-02 a Q-13 (tamaño PDF 60 mm, analítica Plausible sin cookies, consentimiento según jurisdicción, AdSense como opción, matriz 5 lectores × 3 dispositivos, sin WASM en CI, dominio generarunqr.com, Sentry con sendDefaultPii: false, máximo dos slots publicitarios, WEP «no vacía y ≤ 63»). Unifica `metadataBase` en `app/layout.tsx` y `app/page.tsx` usando `config.appUrl`. Documenta decisiones en PRD §6.3/§8.4. |

### 1.2. Convenciones del documento

| Convención | Significado |
| --- | --- |
| **(decisión)** | Elección cerrada. Implementar tal como se describe; cambiarla exige un ADR nuevo o una revisión de su ADR. |
| **(supuesto)** | Afirmación no verificada con una fuente autoritativa en la fecha del documento. Debe validarse antes de depender de ella. |
| **(propuesto)** | Objetivo numérico o umbral de calidad no medido todavía. Se contrasta con mediciones reales. |
| **Fase 1** | Componente, flujo o archivo que se implementa en el MVP estático (secciones 2 a 19). |
| **Fase 2** | Componente, backend, esquema o flujo de QR Dinámicos, analítica con IP y cuentas (sección 20). |
| **Futuro (no implementado)** | Componente previsto que **no** existe en el repositorio durante la Fase 1. En diagramas de Fase 1 se dibuja con línea discontinua. |
| `FR-###` / `NFR-###` / `US-###` | Identificadores del PRD v1.0 (`docs/GENERARUNQR-PRD-MVP-PHASE-1.md`). |
| `FR-2##` / `NFR-2##` | Identificadores de la Fase 2 (QR Dinámicos). |
| `ADR-###` / `ADR-2##` | Decisiones registradas en la sección 14 (Fase 1) y 20.10 (Fase 2). |
| `P-###`, `C-###`, `DT-###` | Principio, restricción y deuda técnica, respectivamente. |
| `D-###` | Decisión técnica aprobada que cierra una pregunta abierta o un supuesto. Se registra en 18.3. |

Regla de lectura: si una afirmación de este documento contradice el PRD, prevalece el PRD y este documento debe corregirse. Si el PRD es ambiguo, la ambigüedad se registra en la sección 18 y no se resuelve por conveniencia de implementación.

### 1.3. Relación con los demás documentos

| Documento | Relación |
| --- | --- |
| `docs/GENERARUNQR-PRD-MVP-PHASE-1.md` | Fija **qué** y **por qué** en la Fase 1. Este documento fija **cómo** y **con qué**. |
| `docs/GENERARUNQR-PRD-DYNAMIC-PHASE-2.md` | Fija **qué** y **por qué** en la Fase 2 (QR dinámicos, analítica con IP, cuentas). |
| `docs/design-system/` | Única fuente de verdad de tokens, tipografía, radios, elevación y patrones de componentes. |
| `docs/prototype/` | Referencia visual y de estados (1440 / 768 / 390 px). |
| `docs/CONTRIBUTING.md`, `docs/CI-CD.md`, `docs/COMMANDS.md` | Convenciones de trabajo, pipeline y comandos existentes. |
| `generarunqr-web/AGENTS.md` | Reglas específicas del subproyecto Next.js. |
| `QR Generation & Compatibility Specification` | Pendiente en el PRD. Cuando exista, desarrollará las reglas de codificación de bajo nivel. |

### 1.4. Qué resuelve este documento

Un desarrollador o agente debe poder implementar la **Fase 1** y la **Fase 2** sin tomar decisiones adicionales de arquitectura: qué dependencias añadir, dónde vive cada responsabilidad, cómo se representa un QR, cómo se valida, cómo se exporta, cómo se diseña el backend en NestJS y el esquema PostgreSQL/Prisma, cómo se captura legalmente la IP en escaneos dinámicos y cómo se despliega en AWS Amplify.

---

## 2. Resumen ejecutivo

### 2.1. La arquitectura en una frase

- **Fase 1 (Estática):** Un sitio **estático** generado con **Next.js 16.5.1 (App Router, `output: 'export'`)** donde toda la generación, personalización y exportación de QR ocurre **en el navegador**, sin backend, sin base de datos y sin persistencia.
- **Fase 2 (Dinámica):** Sin alterar la experiencia estática de `/`, añade las rutas separadas `/dinamicos` y `/dashboard` desplegadas en **AWS Amplify**, conectadas a un **backend independiente en NestJS** (API REST `/v1`, OpenAPI 3.1, errores RFC 9457) con **PostgreSQL (Prisma)**, **Redis/caché** para redirección rápida (`GET /:slug`), **Amazon S3** para archivos y **analítica enriquecida con captura legal de IP**.

### 2.2. Decisiones estructurales (Fase 1)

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
| 11 | Hosting | Artefacto estático (`out/`) en CDN; Vercel como opción primaria en Fase 1 y **AWS Amplify** como plataforma unificada al evolucionar a Fase 2; cabeceras de seguridad en el host | ADR-010, ADR-203 |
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

*(Todo lo relativo a cuentas, API REST en NestJS, PostgreSQL, S3, redirección `/:slug` y captura de IP vive exclusivamente en la **Fase 2 — sección 20**).*

### 2.4. Riesgos arquitectónicos dominantes (Fase 1)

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
| C-02 | No se implementa backend en la Fase 1 | PRD 5.1 | Sin Route Handlers, sin Server Actions, sin base de datos, sin servicios propios en Fase 1. |
| C-03 | El backend futuro será independiente de Next.js | Prompt de arquitectura | El contrato se define en HTTP/JSON/OpenAPI; en Fase 2 se implementa con **NestJS** (ADR-202). |
| C-04 | Generación y exportación íntegramente en el cliente | PRD 5.1, 8.1 | El servidor solo entrega estáticos. La codificación QR, la validación y los exportadores viven en el bundle de cliente. |
| C-05 | Sin persistencia del payload | PRD 3.7, 5.3, NFR-010 | Estado solo en memoria; prohibido `localStorage`/`sessionStorage`/cookies/IndexedDB para contenido QR. |
| C-06 | Sin cuenta, login ni historial en Fase 1 | PRD 3.7, 3.13 | No hay rutas protegidas, ni *middleware* de sesión, ni flujos de autenticación en Fase 1. |
| C-07 | Design System existente como única fuente visual | PRD 9, AGENTS.md 7 | Se consumen tokens y componentes; no se crean colores, tipografías, radios ni sombras nuevos. |
| C-08 | Límites de payload fijados en el PRD | PRD 3.3 | Los esquemas de validación reproducen exactamente esos límites; no se relajan por comodidad técnica. |
| C-09 | ECC M por defecto, H con logotipo | PRD 3.4, FR-011, FR-019 | El nivel de corrección es una propiedad derivada del estado, no una opción libre del usuario. |
| C-10 | Exportaciones PNG 512/1024/2048 px y PDF 40/60/100 mm | PRD 3.4, VD-05, D-01 | Los presets son constantes del dominio de exportación. En PDF, la medida es el ancho total del símbolo **incluida** la zona de silencio, sin deformación y centrado en A4 (D-01). |
| C-11 | Máximo dos slots publicitarios por página | PRD 3.12, FR-034 | Dos componentes de slot como máximo, con altura reservada y etiqueta visible. |
| C-12 | Stack ya instalado en `generarunqr-web/package.json` | Repositorio | Se reutiliza lo instalado (Next, React, zod, RHF, Tailwind 4, shadcn/base-ui, Vitest). Añadir dependencias exige justificación en ADR y aprobación. |

### 3.2. Trazabilidad PRD → arquitectura (Fase 1)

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

### 3.3. Exclusiones técnicas explícitas de la Fase 1

No se implementan en la Fase 1 (aunque la Fase 2 sí incorpora cuentas, base de datos, S3, API NestJS y QR dinámicos — ver sección 20): cuentas y sesiones, base de datos, almacenamiento de objetos, API propia, generación en servidor, QR dinámicos, historial local, internacionalización, *feature flag service*, observabilidad distribuida (trazas), CDN de imágenes remotas, *design system* alternativo, Radix UI, librería global de estado y E2E ejecutados por agentes.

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
| P-01 | Simplicidad primero | Un solo despliegue estático en F1, un solo módulo de dominio QR; backend modular en F2 | Capas ceremoniales, repositorios vacíos, inyección de dependencias innecesaria en F1 |
| P-02 | Separación de responsabilidades | Dominio puro (payload, validación, contraste) separado de render (librería QR) y de UI (React) | Lógica de escape o de contraste dentro de componentes JSX |
| P-03 | Bajo acoplamiento | El dominio no importa `qr-code-styling`, React, Next ni el DOM; el render se accede por un adaptador | Importar la librería QR desde formularios o desde el componente de vista previa |
| P-04 | Alta cohesión | Todo lo del generador vive en `features/qr-generator/` con subcarpetas por responsabilidad | Carpetas globales `utils/`, `services/`, `helpers/` con contenido heterogéneo |
| P-05 | Seguridad por diseño | El payload es texto opaco; nunca se interpreta como HTML; validación de archivos por firma; sin `dangerouslySetInnerHTML` con datos de usuario | Renderizar SVG subido por el usuario, interpolar payload en el DOM, confiar en la extensión del archivo |
| P-06 | Privacidad por defecto | En F1 sin red, sin almacenamiento y sin logs del contenido; en F2 retención acotada y anonimización de IP | Enviar el payload como parámetro de evento «para depurar» |
| P-07 | Tipado como contrato | `strict: true`, sin `any`, uniones discriminadas, `z.infer` como fuente de tipos de formulario | Duplicar interfaces a mano junto a los esquemas de validación |
| P-08 | Rendimiento medible | Presupuesto de JS, carga diferida de renderizador y PDF, actualización de vista previa con *debounce* | Importar `jspdf` o `qr-code-styling` en el árbol del layout |
| P-09 | Accesibilidad no negociable | Estados con texto e icono, `aria-live`, foco gestionado, contraste WCAG, controles ≥ 44 px en táctil | Comunicar errores solo con color o con `title` |
| P-10 | Evolución incremental | El contrato futuro se define ahora; el código que lo consume se escribe cuando exista una necesidad real | Crear `ApiClient`, «capa de servicios» y *mocks* de backend sin consumidor |
| P-11 | Complejidad operativa mínima | Sin contenedores ni BD en F1; en F2 infraestructura gestionada en AWS (Amplify, RDS, S3) | Añadir Docker, Prisma o un BFF propio durante la Fase 1 |
| P-12 | Reutilización justificada | Se usan componentes de `components/ui/`, helpers de `lib/` y hooks de `hooks/` antes de crear equivalentes | Duplicar `cn`, un `useMobile` propio o un botón nuevo con estilos distintos |

**Regla de oro de la arquitectura:** una abstracción solo se introduce cuando resuelve un problema presente. Las dos abstracciones que sí se justifican hoy son el **adaptador de renderizado** (aísla una dependencia externa con riesgo de mantenimiento) y el **constructor de payload** (unifica siete formatos y es la puerta de la privacidad). El resto se mantiene directo.

---

## 5. Selección de tecnología y justificación

### 5.1. Aplicación Next.js

#### 5.1.1. Versión, router y configuración

| Aspecto | Decisión | Justificación |
| --- | --- | --- |
| Versión | **Next.js 16.5.1** (fijada en `package.json`, sin rango abierto) | Es el framework que ya usa el repositorio (C-01), con React 19.3.1. Cambiar de *major* durante la Fase 1 introduciría riesgo sin beneficio. |
| Router | **App Router** | Es el router por defecto de Next 16 y el que usan los documentos locales del proyecto. |
| Salida de build | **`output: 'export'`** (exportación estática en Fase 1) | La Fase 1 no tiene runtime de servidor: la generación es cliente (C-04) y no hay API (C-02). El build estático **impide por construcción** introducir Route Handlers dependientes de `Request`, Server Actions, cookies, ISR o `headers()`. |
| Renderizado de la página | **Prerenderizado estático en build** de la única ruta `/` | SEO e indexabilidad (FR-036, PRD 5.4) con HTML completo desde el primer byte, sin SSR por petición. |
| Server vs Client Components | Server Components para layout, metadatos, contenido editorial y JSON-LD; **un** límite de cliente para el generador | Minimiza JavaScript enviado y mantiene el contenido rastreable sin hidratar la página entera. |
| Route Handlers | **Ninguno** en Fase 1 | Sin responsabilidades de servidor. |
| Server Actions | **Ninguna** | Serían la frontera específica de Next.js que C-03 prohíbe como única vía de integración. |
| Middleware / Proxy | **Ninguno** | No hay redirecciones, sesiones ni reescrituras en Fase 1. |
| `next/image` | Solo para imágenes locales del sitio, con `images.unoptimized: true` | La optimización de imágenes de Next requiere servidor y no está disponible en exportación estática. |
| Turbopack | **Sí**, como bundler por defecto del proyecto | Velocidad de desarrollo y build sin configuración adicional. |

Consecuencias operativas de `output: 'export'` que la arquitectura asume de forma explícita:

1. No existe `next start`: el despliegue es el contenido de `out/` servido por un CDN.
2. `headers()`, `rewrites()`, `redirects()` y Middleware no aplican; **las cabeceras de seguridad las configura el host** (sección 10.7, ADR-010 y en Fase 2 `customHttp.yml` de AWS Amplify).
3. No hay optimización de imágenes ni ISR; el contenido cambia solo al reconstruir y desplegar.
4. El build falla si alguien intenta usar una función incompatible, lo que funciona como prueba automática de la restricción C-02.

#### 5.1.2. Por qué no otras configuraciones

| Alternativa | Por qué se descarta |
| --- | --- |
| Next.js con SSR por petición y Route Handlers | No hay datos de servidor que renderizar; añade runtime, coste, superficie de ataque y una frontera Next-específica que contradice C-03. |
| Next.js con Server Actions para «futuro backend» | Acopla el contrato al framework, imposibilita reutilizarlo desde otro cliente y convierte una migración en una reescritura. |
| Astro / Vite + React SPA | Prohibido por C-01 y no aporta ventaja: Next ya resuelve SEO estático y estructura. |
| SPA pura con React Router | Peor SEO técnico (FR-036) y sin beneficio al no haber rutas autenticadas en Fase 1. |

#### 5.1.3. Límite de cliente (isla)

El generador se monta en un único Client Component de frontera (`QrGenerator`) que contiene selector, formulario, personalización, vista previa y descargas. El resto del árbol (encabezado, contenido SEO, FAQ, pie, slots publicitarios) permanece en Server Components o en componentes estáticos.

Regla: **solo el árbol interactivo se marca con `'use client'`**. Un archivo de dominio (payload, validación, contraste) **nunca** lleva `'use client'`: es TypeScript puro y debe poder ejecutarse en Node para las pruebas.

#### 5.1.4. SEO y rendimiento derivados del renderizado

- `metadata` exportado desde `app/layout.tsx` / `app/page.tsx` con title, description, canonical absoluto y Open Graph básico.
- `app/sitemap.ts` y `app/robots.ts` generados en build como recursos estáticos (`export const dynamic = 'force-static'`).
- Datos estructurados `WebApplication` (y `FAQPage` si la FAQ es visible) serializados con `JSON.stringify` desde un objeto tipado en un Server Component; **nunca** desde datos de usuario.
- Un solo `H1`; jerarquía `H2`/`H3` según PRD 5.4.
- Sin fuentes de terceros: `@fontsource-variable/inter` y `@fontsource-variable/jetbrains-mono` ya están instalados y se sirven localmente.

### 5.2. Lenguaje y seguridad de tipos

| Aspecto | Decisión |
| --- | --- |
| Lenguaje | **TypeScript 5.x** con `strict: true` (ya configurado en `generarunqr-web/tsconfig.json`) |
| Reglas adicionales | Prohibido `any` implícito o explícito, `as` sobre datos externos, `@ts-ignore` y `@ts-expect-error` sin justificación |
| Tipos de dominio | Uniones discriminadas por `type`; tipos de formulario inferidos con `z.infer` de los esquemas |
| Contratos entre capas | El dominio exporta tipos e interfaces; la UI **no** importa tipos de la librería QR ni de `jspdf` |
| Aritmética de color/módulos | Funciones puras con entradas validadas y salidas acotadas; sin `Math.random`, sin dependencia de la hora salvo el nombre de archivo |

**Límite infranqueable:** ningún tipo del dominio (`QrContent`, `QrStyle`, `QrExportRequest`) puede importar de `qr-code-styling`. El adaptador traduce del dominio a la librería, no al contrario (ADR-003, ADR-004).

### 5.3. Generación de QR

#### 5.3.1. Requisitos que debe cumplir la solución

Siete tipos con payloads definidos en el PRD 3.3; ECC M/H; color de primer plano y fondo; cuatro patrones de módulos; tres estilos de esquina; logotipo centrado ≤ 20 % del área; zona de silencio de 4 a 10 **módulos**; salida PNG de 512/1024/2048 px; SVG autónomo; PDF vectorial; 100 % local; tipos TypeScript; licencia permisiva.

#### 5.3.2. Alternativas evaluadas

| Criterio | `qr-code-styling@1.9.2` | `qrcode@1.5.4` (node-qrcode) | `qrcode-generator@1.4.4` | `react-qr-code` | API comercial |
| --- | --- | --- | --- | --- | --- |
| ECC configurable (L/M/Q/H) | Sí | Sí | Sí | Sí (nivel) | Depende |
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
| Mantenimiento | 1.9.2 (11/04/2025); repositorio activo; 119 incidencias abiertas (verificado 14/12/2026) | Activo | Estable | Activo | N/A |
| Adecuación al PRD | **Completa** | Parcial (sin estilos ni logo) | Solo matriz | Insuficiente | Inaceptable por privacidad |

#### 5.3.3. Decisión

**`qr-code-styling@1.9.2` como único renderizador**, encapsulado tras una interfaz propia (`QrRenderer`). Complementos:

- **`qrcode-generator`** (dependencia transitiva ya incluida por `qr-code-styling`) se usa **solo** para obtener el número de módulos/versión de un payload.
- **`jspdf@4.2.1` + `svg2pdf.js@2.9.0`** para el PDF vectorial (5.6).
- El PNG se produce desde el mismo renderizador (`type: 'canvas'`), no desde una captura del DOM.

Fórmula de zona de silencio en módulos:

```
moduleCount = módulos del payload (qrcode-generator)
marginPx    = round((modules * size) / (moduleCount + 2 * modules))
```

#### 5.3.4. Riesgos asumidos y condiciones de revisión

| Riesgo | Mitigación | Condición para revisar |
| --- | --- | --- |
| Mantenimiento de un proyecto con un solo mantenedor principal | Adaptador aislado + pruebas de contrato del renderizador | Sin publicaciones ni correcciones relevantes durante 6 meses |
| La librería no reproduce un patrón/esquina aprobado en la matriz de escaneo | Solo se habilitan los estilos que pasen la matriz (PRD 3.4.5) | Fallo de lectura reproducible en la matriz |
| Diferencias de rasterizado entre navegadores | Prueba de exportación por navegador y validación de apertura del archivo | Regresión en Safari/iOS (R-06) |

### 5.4. Validación de datos

**Decisión:** `zod@4.6.7` (ya presente) como **única** fuente de validación de forma. Estructura de tres capas de validación:

1. **Forma y límites** (zod por tipo): obligatoriedad, longitudes, formatos, enums.
2. **Normalización semántica** (funciones puras): `https://` implícito, limpieza de separadores en teléfonos, percent-encoding, escape de WiFi/vCard, orden de campos.
3. **Capacidad y legibilidad** (funciones puras): módulos/versión del payload, desbordamiento de capacidad, contraste, área del logo.

### 5.5. Estilos e integración con el Design System

- **Tailwind CSS 4.3.3** con los tokens de `app/globals.css`.
- **shadcn/ui (`base-nova`) sobre `@base-ui/react`** ya instalados; no se introduce Radix UI.
- **`class-variance-authority` + `cn`** + **`lucide-react`**.
- Prohibiciones: colores arbitrarios (`bg-[#...]`), tamaños de texto inventados, radios o sombras nuevas.

### 5.6. Archivos, exportaciones y gestión de memoria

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

- Una sola exportación activa por vez; `ObjectURL` revocados tras iniciar la descarga; canvas temporales liberados.

### 5.7. Gestión de estado

**Decisión:** `useReducer` con acciones tipadas + `QrGeneratorProvider` en el subárbol del generador. React Hook Form gestiona el formulario activo; al cambiar de tipo se guarda `getValues()` en `drafts[type]` y se restaura con `reset(drafts[nextType])`. En Fase 2, `@tanstack/react-query` se activa para las llamadas al backend NestJS de `/dinamicos` y `/dashboard`.

### 5.8. Analítica y publicidad

- **Analítica Fase 1:** sin cookies con adaptador propio (`lib/analytics.ts`) y lista cerrada de seis eventos (`qr_type_selected`, `qr_generated`, `qr_customized`, `logo_uploaded`, `download_format_selected`, `qr_downloaded`). Plausible como opción primaria.
- **Publicidad:** Google AdSense en `AdSlot` aislado, altura reservada (`min-height`), etiqueta «Publicidad», carga diferida, *error boundary* propio, controlado por `NEXT_PUBLIC_ADS_ENABLED`.

### 5.9. Pruebas

- **Vitest 4 + Testing Library + jsdom** para dominio y componentes (objetivo ≥ 90 % en `domain/`, ≥ 70 % global).
- **axe-core** para accesibilidad.
- **Playwright** reservado a CI/humanos (nunca por agentes).
- **Matriz física de escaneo** (5 lectores × 3 dispositivos) obligatoria.

### 5.10. Despliegue e infraestructura

- **Fase 1:** artefacto estático (`out/`) en CDN (**Vercel** como opción primaria; Cloudflare Pages / Netlify equivalentes).
- **Fase 2:** despliegue unificado en **AWS Amplify Hosting** (`customHttp.yml` para cabeceras de seguridad) + **backend NestJS** + **PostgreSQL (RDS)** + **Amazon S3** (ver sección 20.9).

### 5.11. Dependencias que se añaden en la Fase 1

| Dependencia | Versión | Propósito |
| --- | --- | --- |
| `qr-code-styling` | `1.9.2` (fijada) | Renderizado de QR con estilos y logotipo |
| `jspdf` | `4.2.1` | Documento PDF en el cliente |
| `svg2pdf.js` | `2.9.0` | Insertar el SVG canónico en el PDF como vectores |
| `@sentry/browser` | Última estable al instalar | Reporte de errores del cliente |
| `qrcode-generator` | Transitiva de `qr-code-styling` | Número de módulos/versión para margen y capacidad |

---

## 6. Arquitectura del sistema (Fase 1)

### 6.1. Diagrama de contexto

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

  subgraph FUT["Fase 2 — Backend NestJS (ver sección 20)"]
    API["Backend NestJS<br/>(/v1 + Redirect /:slug)"]
    IDP["Autenticación / OIDC"]
  end

  U -->|"HTTPS: carga la página"| CDN
  CDN -->|"HTML, CSS, JS, recursos"| WEB
  WEB -->|"genera QR en el navegador<br/>sin enviar el payload"| U
  U -->|"QR impreso o en pantalla"| LE
  WEB -.->|"eventos permitidos, sin payload"| AN
  WEB -.->|"impresiones/clics, sin payload"| ADS
  WEB -.->|"errores sin datos personales"| ERR
  WEB -.->|"HTTP/JSON /v1 (Fase 2)"| API
  API -.-> IDP

  classDef future fill:#fff,stroke:#888,stroke-width:1px,stroke-dasharray: 5 5,color:#555;
  class API,IDP future;
  class FUT future;
```

### 6.2. Responsabilidades por componente (Fase 1)

- `app/layout.tsx`, `app/page.tsx`: estructura, metadatos, canonical, JSON-LD y montaje de la isla.
- `QrGenerator`: frontera `'use client'`.
- `QrTypeSelector`, formularios por tipo, `StylePanel`, `LogoUploader`, `PreviewPanel`, `DownloadBar`, `StatusRegion`.
- `domain/`: TypeScript puro (sin React, DOM, Next ni librería QR).
- `render/`: interfaz `QrRenderer` + adaptador `qr-code-styling`.
- `export/`: SVG, PNG y PDF vectorial.

---

## 7. Arquitectura de la aplicación y organización del código (`generarunqr-web`)

```text
generarunqr-web/
├── app/
│   ├── layout.tsx                    # Metadatos globales, fuentes, tokens
│   ├── page.tsx                      # Fase 1 (/) — Server Component estático
│   ├── dinamicos/                    # Fase 2 — Creación de QR dinámicos
│   ├── dashboard/                    # Fase 2 — Panel de métricas y gestión
│   ├── globals.css                   # Design System
│   ├── sitemap.ts                    # Generado en build
│   └── robots.ts                     # Generado en build
├── components/
│   ├── ui/                           # shadcn/ui (base-nova + @base-ui/react)
│   ├── layout/                       # Header, Footer, SectionHeading
│   └── ads/ad-slot.tsx
├── features/
│   ├── qr-generator/                 # Dominio puro + render + export (reutilizado en Fase 1 y 2)
│   │   ├── index.ts
│   │   ├── domain/
│   │   ├── render/
│   │   ├── export/
│   │   ├── state/
│   │   └── components/
│   └── dynamic-qr/                   # Fase 2 — Cliente API /v1, dashboard, analítica con IP
├── hooks/
└── lib/
    ├── config.ts
    ├── analytics/
    ├── errors.ts
    └── utils.ts
```

---

## 8. Dominio QR y modelo de datos (Fase 1)

- **Tipos (`QrType`):** `'url' | 'wifi' | 'whatsapp' | 'phone' | 'text' | 'email' | 'vcard'`.
- **Estilo (`QrStyle`):** `foreground`, `background`, `pattern` (`square | rounded | dots | smooth`), `corner` (`square | rounded | circle`), `marginModules` (`4..10`), `logo` (`LogoAsset | null`), `presetId`.
- **ECC derivado:** `errorCorrectionFor = (style) => style.logo ? 'H' : 'M'`.
- **Exportación PDF (D-01):** 40 / 60 / 100 mm = ancho total del símbolo **incluida la zona de silencio**, cuadrado, centrado en A4 (210 × 297 mm), escala 100 %.
- **Normalización URL (D-04):** conserva `http://` y `https://`; antepone `https://` si falta esquema; rechaza `javascript:`, `data:`, `file:`, `ftp:`.
- **Seguridad WiFi (D-03):** `WPA` → `T:WPA` (cubre WPA/WPA2/WPA3), `WEP` → `T:WEP`, `OPEN` → `T:nopass` (sin `P:`); escape de `\ ; , : "`; contraseña nunca en logs.
- **vCard 3.0 (D-02):** `BEGIN:VCARD` / `VERSION:3.0` / `END:VCARD`, `N` y `FN` obligatorios, UTF-8, escape RFC 2426, omisión de vacíos, plegado ≤ 75 octetos.
- **Invariantes:** `INV-01` a `INV-14` se mantienen vigentes y se verifican en Vitest.

---

## 9. Estrategia de integración y contrato API `/v1`

- **Estilo:** REST sobre HTTPS con JSON, prefijo `/v1`, documentado con **OpenAPI 3.1**.
- **Respuestas de éxito:** envoltorio `{ "data": ... }` y `next_cursor` cuando aplique.
- **Errores:** **RFC 9457** (`application/problem+json`) con `type`, `title`, `status`, `detail`, `instance` y `errors[]`.
- **Versionado:** cambios compatibles en `/v1`; incompatibles requieren `/v2`.
- **Implementación:** En la Fase 1 el cliente HTTP no existe (solo se reserva `NEXT_PUBLIC_API_BASE_URL` en `lib/config.ts`); en la **Fase 2** este contrato lo implementa directamente el backend en **NestJS** (sección 20.8).

---

## 10. Arquitectura de seguridad y privacidad (Fase 1)

- Payload tratado siempre como texto opaco; sin `dangerouslySetInnerHTML`.
- SVG mostrado como `<img src="data:image/svg+xml,...">`.
- Logotipos validados por MIME **y** firma de bytes; límites 1 MB y 1024 × 1024; recodificación en canvas a PNG `data:` URI.
- Cabeceras de seguridad configuradas en el host (`vercel.json` en Vercel o `customHttp.yml` en AWS Amplify).
- Sin secretos en el bundle estático (`NEXT_PUBLIC_*` es siempre público).

---

## 11. Arquitectura de rendimiento (Fase 1)

- **JS inicial:** ≤ 250 kB gzip (NFR-006).
- `qr-code-styling` y `jspdf` + `svg2pdf.js` cargados por `import()` dinámico.
- *Debounce* de 100 ms en vista previa (objetivo ≤ 200 ms p95).
- LCP ≤ 2,5 s · INP ≤ 200 ms · CLS ≤ 0,1.

---

## 12. Manejo de errores y observabilidad

- Taxonomía unificada: `FIELD_*`, `CAPACITY_EXCEEDED`, `PAYLOAD_NOT_ENCODABLE`, `LOGO_INVALID`, `LOGO_TOO_LARGE`, `RENDER_FAILED`, `EXPORT_FAILED`, `THIRD_PARTY_FAILED`, `UNEXPECTED`.
- **Sentry** (`@sentry/browser`) con `sendDefaultPii: false`, *Session Replay* desactivado y scrubbing de campos de formulario.

---

## 13. Entornos y configuración

| Variable | Ámbito | Pública | Uso |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | Build | Sí | Canonical, sitemap, Open Graph |
| `NEXT_PUBLIC_APP_ENV` | Build | Sí | `local` \| `preview` \| `production` |
| `NEXT_PUBLIC_ANALYTICS_ENABLED` | Build | Sí | Activa analítica (Fase 1) |
| `NEXT_PUBLIC_ANALYTICS_DOMAIN` | Build | Sí | Identificador público del sitio |
| `NEXT_PUBLIC_ADS_ENABLED` | Build | Sí | Activa slots publicitarios |
| `NEXT_PUBLIC_ADS_CLIENT` | Build | Sí | Cliente publicitario |
| `NEXT_PUBLIC_SENTRY_DSN` | Build | Sí | DSN de errores |
| `NEXT_PUBLIC_API_BASE_URL` | Build | Sí | **Base del backend NestJS (Fase 2)** |
| `NEXT_PUBLIC_SHORT_DOMAIN` | Build | Sí | **Dominio corto para redirección `/:slug` (Fase 2)** |

---

## 14. Registros de decisiones de arquitectura (ADR — Fase 1)

| ID | Título | Estado |
| --- | --- | --- |
| **ADR-001** | Next.js 16.5.1 con App Router y exportación estática | Aceptado |
| **ADR-002** | Generación y exportación 100 % en el cliente, sin persistencia | Aceptado |
| **ADR-003** | `qr-code-styling` encapsulada tras un adaptador de renderizado | Aceptado |
| **ADR-004** | Constructores de payload puros y unión discriminada por tipo | Aceptado |
| **ADR-005** | Zod como única fuente de validación y de tipos | Aceptado |
| **ADR-006** | Estado local con `useReducer` + React Hook Form, sin librería global | Aceptado |
| **ADR-007** | SVG canónico, PNG rasterizado y PDF vectorial | Aceptado |
| **ADR-008** | Procesamiento de logotipos en el navegador con validación por firma | Aceptado |
| **ADR-009** | Vitest y Testing Library; Playwright reservado a humanos/CI; escaneo físico obligatorio | Aceptado |
| **ADR-010** | Hosting estático en CDN con configuración en build-time | Aceptado |
| **ADR-011** | Contrato REST/OpenAPI 3.1 y frontera HTTP propia para el backend futuro | Aceptado |
| **ADR-012** | Analítica sin cookies con parámetros cerrados y publicidad diferida y condicionada | Aceptado |
| **ADR-013** | Renderizador y exportadores en chunks diferidos con presupuesto de JS | Aceptado |

---

## 15. Matriz de decisión tecnológica (Fase 1)

*(Se mantiene íntegra la matriz de la v1.1: Next.js 16.5.1 SSG, `qr-code-styling@1.9.2`, `jspdf@4.2.1` + `svg2pdf.js@2.9.0`, `zod@4.6.7`, RHF, `useReducer`, Tailwind 4 + shadcn/Base UI, firma + canvas local, Plausible, AdSense, Vitest 4, Playwright en CI/humano, Vercel en F1 → AWS Amplify en F2, `@sentry/browser`, REST + OpenAPI 3.1).*

---

## 16. Fases de implementación (Fase 1)

| # | Fase | Entregables principales | Criterio de finalización |
| --- | --- | --- | --- |
| **F1** | Fundamentos técnicos | `output: 'export'`, `lib/config.ts`, preview con `noindex` | Lint/format/typecheck/test en verde |
| **F2** | Dominio QR y payloads | 7 constructores puros, esquemas zod, D-02/D-03/D-04 | Pruebas unitarias en verde |
| **F3** | Formularios y validación | Selector, 7 formularios, borradores, `aria-live` | Flujo completo por teclado |
| **F4** | Personalización y vista previa | Adaptador QR, margen en módulos, contraste, logo | Vista previa ≤ 200 ms, ECC H con logo |
| **F5** | Exportación y descarga | PNG, SVG y PDF vectorial (D-01) | Paridad verificada e impresión real |
| **F6** | Responsive y accesibilidad | 390/768/1440 px, barra fija, WCAG 2.2 AA | Sin scroll horizontal ni errores críticos axe |
| **F7** | SEO, analítica y publicidad | Sitemap, robots, JSON-LD, 6 eventos, 2 `AdSlot` | Eventos sin payload y cero CLS |
| **F8** | Pruebas, rendimiento y producción | Matriz física, CWV, Sentry, privacidad | Puertas de salida del PRD 7.6 |

---

## 17. Deuda técnica y evolución futura

- Simplificaciones aceptadas `DT-01` a `DT-10` documentadas para la Fase 1.
- La evolución hacia **QR dinámicos, cuentas, analítica con IP y almacenamiento en la nube** se aborda formalmente en la **sección 20 (Fase 2)** sin modificar la naturaleza privada y estática del generador de `/`.

---

## 18. Preguntas abiertas, supuestos y decisiones aprobadas

- **Cerradas el 14/12/2026:** `D-01` (PDF 40/60/100 mm con zona de silencio, centrado en A4, 100 %), `D-02` (vCard 3.0), `D-03` (WiFi WPA/WEP/nopass), `D-04` (`https://` implícito).
- **Cerradas en esta revisión:** `Q-02` (tamaño PDF predeterminado: **60 mm**, coincide con `defaultPdfSize`), `Q-03` (analítica: **Plausible**, sin cookies, seis eventos), `Q-04` (consentimiento: **sin cookies**, según jurisdicción), `Q-05` (publicidad: **Google AdSense** como opción, máximo dos slots), `Q-08` (matriz dispositivos: **5 lectores × 3 dispositivos**), `Q-09` (WASM en CI: **no se usa**), `Q-10` (dominio definitivo: **generarunqr.com**), `Q-11` (Sentry: **@sentry/browser**, `sendDefaultPii: false`), `Q-12` (slots publicitarios: **máximo dos, altura reservada, fuera del generador**), `Q-13` (WEP: **basta con «no vacía y ≤ 63»**). Todas documentadas en PRD §8.4.
- **Supuestos abiertos:** `S-01` a `S-07` (ver tabla 3.4).

---

## 19. Referencias técnicas

- Fuentes `R-01` a `R-23` verificadas el 14/12/2026 (Next.js 16.5.1, `qr-code-styling@1.9.2`, `jspdf@4.2.1`, `svg2pdf.js@2.9.0`, `zod@4.6.7`, ISO/IEC 18004, WCAG 2.2, RFC 9457, RFC 2426, OpenAPI 3.1).

---

## 20. Arquitectura Técnica y Decisiones — Fase 2 (QR Dinámicos, Analítica con IP y AWS)

Esta sección define la arquitectura completa de la **Fase 2**, completamente alineada con el contrato REST `/v1` de la sección 9 y reutilizando el dominio puro (`domain/`) y el renderizador (`render/`) de la Fase 1.

### 20.1. Decisiones estructurales de Fase 2

| # | Área | Decisión (resumen) | ADR |
| --- | --- | --- | --- |
| 1 | Separación de flujos | `/` (Estáticos, 100 % cliente, sin cuenta) y `/dinamicos` + `/dashboard` (Dinámicos, NestJS). **No existe conversión de QR estático a dinámico.** | ADR-201 |
| 2 | Backend | **NestJS** (TypeScript) como API REST `/v1` documentada con OpenAPI 3.1 y errores RFC 9457 | ADR-202 |
| 3 | Despliegue en AWS | Frontend Next.js en **AWS Amplify Hosting** (`customHttp.yml`). Backend NestJS empaquetado como contenedor Docker / App Runner (o Lambda según tráfico) detrás de CloudFront | ADR-203 |
| 4 | Base de datos y ORM | **PostgreSQL** (Amazon RDS / Aurora Serverless) gestionado con **Prisma ORM**; tabla `scan_events` indexada por `(qrId, createdAt)` | ADR-204 |
| 5 | Almacenamiento de objetos | **Amazon S3** con URLs prefirmadas para logotipos de marca y PDFs de menús/catálogos | ADR-205 |
| 6 | Redirección `/:slug` | `slug` aleatorio Base62 (mín. 7 caracteres). Resolución en caché (Redis / in-memory) con fallback a PostgreSQL; respuesta `302 Found` sin esperar a la escritura analítica | ADR-206 |
| 7 | Registro de IP y analítica | Extracción de IP real desde `X-Forwarded-For` / `CloudFront-Viewer-Address`, resolución GeoIP/ASN local (MaxMind GeoLite2) o cabeceras CloudFront, detección de bots y escritura asíncrona | ADR-207 |
| 8 | Cumplimiento legal de IP | Retención acotada (90 días de IP completa; luego anonimización automática mediante cron), opción de enmascaramiento por QR (`maskIp`) y aviso legal en *mini-landings* | ADR-208 |
| 9 | Reutilización de Fase 1 | Los paquetes puros `features/qr-generator/domain/` y `render/` se reutilizan en `/dinamicos` sin duplicar lógica | ADR-209 |
| 10 | Seguridad Anti-Abuso | Validación de URLs de destino contra listas de phishing (Google Safe Browsing) al crear/editar QR dinámicos y *rate-limiting* con `@nestjs/throttler` | ADR-210 |

### 20.2. Trazabilidad PRD Fase 2 → arquitectura

| Requisito | Mecanismo técnico | Sección / ADR |
| --- | --- | --- |
| **FR-201** (Separación Estático/Dinámico) | Rutas independientes en Next.js; sin botón ni endpoint de conversión | 20.3, ADR-201 |
| **FR-202** (Redirección `/:slug`) | `RedirectModule` en NestJS con caché de slugs y respuesta `302` | 20.5, ADR-206 |
| **FR-203** (Edición en tiempo real) | `PATCH /v1/qrs/:id` actualiza PostgreSQL e invalida la clave en caché en ≤ 5 s | 20.5, ADR-206 |
| **FR-204** (Pausa y fallback) | Estados `ACTIVE`, `PAUSED`, `EXPIRED`; render de página puente o redirección a `fallbackUrl` | 20.5 |
| **FR-205 / FR-206** (IP y log detallado) | `AnalyticsModule` captura IP, ISP, GeoIP, SO, navegador, idioma, `Referer`, UTM y `isBot` | 20.6, ADR-207, ADR-208 |
| **FR-207** (Mini-landings) | `LandingPagesModule` con JSON estructurado para `vCard Plus`, `Menú PDF` y `Multi-enlace` | 20.4, 20.5 |
| **FR-208** (Protección por contraseña) | Hash `argon2` / `bcrypt` en `passwordHash`; validación en `POST /:slug/unlock` | 20.5 |
| **NFR-201** (Latencia p95 ≤ 150 ms) | Resolución en caché + ingesta analítica no bloqueante (`setImmediate` / cola) | 20.5, ADR-206 |
| **NFR-203** (Anti-phishing) | `SafeBrowsingService` invocado en creación y edición de destino | 20.7, ADR-210 |
| **NFR-204** (Integridad de slugs) | Generación criptográfica Base62 (7+ caracteres) con índice único en PostgreSQL | 20.4 |

### 20.3. Diagrama de arquitectura (AWS Amplify + NestJS)

```mermaid
flowchart LR
  subgraph PUBLIC["Tráfico de escaneo"]
    Scanner["Teléfono escanea QR"]
  end

  subgraph USER["Gestión y creación"]
    Creator["Usuario / Cliente"]
  end

  subgraph AWS["Infraestructura AWS (Fase 2)"]
    Amplify["AWS Amplify Hosting<br/>(Next.js: /, /dinamicos, /dashboard)"]
    CF["CloudFront / API Gateway"]
    Nest["Backend NestJS<br/>(API /v1 + Redirect /:slug)"]
    Cache[("Redis / ElastiCache<br/>(slug → destino)")]
    RDS[("PostgreSQL (RDS)<br/>Prisma ORM")]
    S3[("Amazon S3<br/>(Logotipos y PDFs)")]
  end

  Scanner -->|"GET /:slug"| CF
  CF --> Nest
  Nest -->|"Consulta rápida"| Cache
  Cache -. "Cache miss" .-> RDS
  Nest -- "302 Redirect / Mini-Landing" --> Scanner
  Nest -. "Evento asíncrono<br/>(IP + UA + GeoIP)" .-> RDS

  Creator -->|"HTTPS"| Amplify
  Amplify -->|"REST /v1 (JWT/HttpOnly)"| CF
  Nest -->|"URLs prefirmadas"| S3
```

### 20.4. Modelo de datos (PostgreSQL + Prisma)

```prisma
enum PlanTier {
  FREE
  ENTREPRENEUR
  PRO
  AGENCY
}

enum DynamicQrType {
  URL
  WHATSAPP
  VCARD_PLUS
  PDF_MENU
  MULTI_LINK
}

enum QrStatus {
  ACTIVE
  PAUSED
  EXPIRED
}

model User {
  id            String      @id @default(cuid())
  email         String      @unique
  name          String?
  passwordHash  String?
  oauthProvider String?
  plan          PlanTier    @default(FREE)
  defaultMaskIp Boolean     @default(false)
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt
  folders       Folder[]
  qrs           DynamicQr[]
}

model Folder {
  id        String      @id @default(cuid())
  userId    String
  user      User        @relation(fields: [userId], references: [id], onDelete: Cascade)
  name      String
  createdAt DateTime    @default(now())
  qrs       DynamicQr[]
}

model DynamicQr {
  id             String        @id @default(cuid())
  userId         String
  user           User          @relation(fields: [userId], references: [id], onDelete: Cascade)
  folderId       String?
  folder         Folder?       @relation(fields: [folderId], references: [id], onDelete: SetNull)
  slug           String        @unique
  name           String
  type           DynamicQrType
  status         QrStatus      @default(ACTIVE)
  destinationUrl String?
  fallbackUrl    String?
  passwordHash   String?
  maskIp         Boolean       @default(false)
  expiresAt      DateTime?
  styleConfig    Json
  landingPage    LandingPage?
  scans          ScanEvent[]
  totalScans     Int           @default(0)
  createdAt      DateTime      @default(now())
  updatedAt      DateTime      @updatedAt

  @@index([userId, status])
  @@index([slug])
}

model LandingPage {
  id          String    @id @default(cuid())
  qrId        String    @unique
  qr          DynamicQr @relation(fields: [qrId], references: [id], onDelete: Cascade)
  title       String
  description String?
  coverS3Key  String?
  pdfS3Key    String?
  themeConfig Json
  blocks      Json
  updatedAt   DateTime  @updatedAt
}

model ScanEvent {
  id           BigInt    @id @default(autoincrement())
  qrId         String
  qr           DynamicQr @relation(fields: [qrId], references: [id], onDelete: Cascade)
  ipAddress    String?
  ipAnonymized Boolean   @default(false)
  country      String?
  region       String?
  city         String?
  isp          String?
  deviceType   String?
  deviceBrand  String?
  os           String?
  osVersion    String?
  browser      String?
  language     String?
  referrer     String?
  utmSource    String?
  utmMedium    String?
  utmCampaign  String?
  isBot        Boolean   @default(false)
  isUnique24h  Boolean   @default(true)
  createdAt    DateTime  @default(now())

  @@index([qrId, createdAt])
  @@index([createdAt])
}
```

### 20.5. Estructura del Backend (NestJS) y flujo de redirección

```text
generarunqr-api/
├── src/
│   ├── main.ts                                # Bootstrap, Swagger (/docs), CORS, ValidationPipe, RFC 9457
│   ├── app.module.ts
│   ├── common/
│   │   ├── filters/problem-details.filter.ts  # Errores application/problem+json (RFC 9457)
│   │   ├── guards/jwt-auth.guard.ts
│   │   └── decorators/real-ip.decorator.ts    # Extrae IP real tras proxy AWS
│   ├── prisma/                                # PrismaService
│   ├── auth/                                  # Login, registro, Google OAuth, cookies HttpOnly
│   ├── qr-dynamic/                            # CRUD de QRs, generación de slug Base62, invalidación de caché
│   ├── redirect/                              # Hot path: GET /:slug, clave, redirección 302
│   ├── analytics/                             # GeoIP/ISP, parser UA, filtro de bots, reportes y CSV
│   ├── landing-pages/                         # CRUD mini-landings (vCard Plus, Menú PDF, Multi-enlace)
│   ├── storage/                               # URLs prefirmadas S3 (logotipos y PDFs ≤ 15 MB)
│   ├── security/                              # SafeBrowsingService + cron de retención de IPs
│   └── billing/                               # Suscripciones (Stripe / Mercado Pago) y cuotas
```

**Flujo crítico `GET /:slug`:** busca el `slug` en caché (Redis/in-memory) → valida estado/expiración/clave → **emite el evento analítico de forma asíncrona sin bloquear la respuesta** → responde `302 Found` hacia `destinationUrl` (o renderiza la *mini-landing*).

### 20.6. Analítica enriquecida y manejo legal de IP

- **IP real:** el decorador `@RealIp()` lee `x-forwarded-for` (primer valor válido) o `cloudfront-viewer-address`, ignorando proxies internos de AWS.
- **Enmascaramiento opcional:** si `qr.maskIp === true`, se trunca el último octeto de IPv4 o los últimos 80 bits de IPv6 antes de persistir.
- **GeoIP / ISP:** resolución local con base **MaxMind GeoLite2** + cabeceras nativas de CloudFront.
- **User-Agent y bots:** parseo con `ua-parser-js` y filtro `isbot` para separar escaneos humanos de previsualizaciones de mensajería.
- **Retención legal (Ley 25.326 / GDPR):** un cron diario (`@nestjs/schedule`) anonimiza `ipAddress = NULL, ipAnonymized = true` en registros con más de **90 días**, conservando indefinidamente los datos agregados (`country`, `city`, `deviceType`, `os`, `browser`, `utm_*`).

### 20.7. Seguridad y anti-abuso (Fase 2)

- **Sesión:** JWT de acceso corto + *refresh token* en cookie `HttpOnly`, `Secure`, `SameSite=Lax`.
- **Anti-phishing:** `SafeBrowsingService` valida `destinationUrl` en cada creación/edición.
- **Rate-limiting:** `@nestjs/throttler` en login, creación de QRs y redirección masiva.
- **S3:** *presigned POST URLs* con validación de MIME real y tamaño (PDF ≤ 15 MB, imágenes ≤ 2 MB).

### 20.8. Endpoints REST `/v1` (Fase 2)

| Método | Ruta | Descripción |
| --- | --- | --- |
| `POST` | `/v1/auth/register` / `/login` / `/logout` | Gestión de sesión con cookies `HttpOnly` |
| `GET` | `/v1/qrs` | Listado paginado por cursor con filtros por carpeta y estado |
| `POST` | `/v1/qrs` | Crea un QR dinámico y genera su `slug` único |
| `PATCH` | `/v1/qrs/:id` | Actualiza destino, estado, clave o estilo (invalida caché) |
| `DELETE` | `/v1/qrs/:id` | Eliminación lógica o permanente del QR |
| `GET` | `/v1/qrs/:id/analytics` | Métricas agregadas (totales, únicos, serie temporal, geo, SO) |
| `GET` | `/v1/qrs/:id/scans` | Log paginado de escaneos individuales (incluyendo IP según plan) |
| `GET` | `/v1/qrs/:id/scans/export` | Exportación CSV de escaneos |
| `POST` | `/v1/storage/presign` | Genera URL prefirmada para subir PDF o logotipo a S3 |
| `GET` | `/:slug` | **Público:** redirección `302` o *mini-landing* |

### 20.9. Despliegue en AWS Amplify

- **Frontend (`generarunqr-web`):** **AWS Amplify Hosting** con build automático por rama (`main` → producción, PRs → *previews* con `X-Robots-Tag: noindex`).
- **Cabeceras de seguridad:** configuradas en **`customHttp.yml`** en la raíz del proyecto (equivalente al `vercel.json` de Fase 1).
- **Backend (`generarunqr-api`):** contenedor Docker de NestJS desplegado en **AWS App Runner / ECS** (o Lambda) bajo la misma cuenta de AWS, enlazado vía `NEXT_PUBLIC_API_BASE_URL` en Amplify.

### 20.10. Registros de decisiones de arquitectura (ADR — Fase 2)

| ID | Título | Decisión | Motivo principal |
| --- | --- | --- | --- |
| **ADR-201** | Sin conversión Estático → Dinámico | Mantener `/` y `/dinamicos` como flujos separados sin migración entre ambos | Simplicidad de UX y cero mezcla entre generación sin cuenta y con cuenta |
| **ADR-202** | Backend en NestJS REST `/v1` | Usar NestJS con Swagger (OpenAPI 3.1) y errores RFC 9457 | Modularidad fuerte y cumplimiento exacto del contrato definido en §9 |
| **ADR-203** | AWS Amplify como plataforma de despliegue | Frontend en Amplify Hosting (`customHttp.yml`) + backend NestJS + RDS + S3 | Unifica la operación en un solo ecosistema cloud con CI/CD y SSL gestionado |
| **ADR-204** | PostgreSQL + Prisma ORM | Base relacional para QRs, usuarios y eventos de escaneo indexados | Consistencia transaccional, consultas analíticas SQL rápidas y migraciones seguras |
| **ADR-205** | Almacenamiento directo en S3 | Usar *presigned URLs* para PDFs y logotipos | Evita saturar la memoria y el ancho de banda del servidor NestJS |
| **ADR-206** | Redirección con caché y analítica no bloqueante | `GET /:slug` resuelve en caché y encola el log sin esperar a PostgreSQL | Protege la latencia (`≤ 150 ms p95`) y la disponibilidad de los QRs impresos |
| **ADR-207** | GeoIP local (MaxMind) | Resolver país, ciudad e ISP en local | Cero latencia externa, sin límites de tasa de terceros y mayor privacidad |
| **ADR-208** | Retención acotada de IP (90 días) | Cron diario que anonimiza IPs antiguas conservando métricas agregadas | Cumplimiento de Ley 25.326 (Argentina) y GDPR |
| **ADR-209** | Reutilización del dominio puro de Fase 1 | Compartir `domain/` y `render/` (estilos, contraste, SVG/PDF) en `/dinamicos` | Evita duplicar la lógica de renderizado |
| **ADR-210** | Safe Browsing en creación/edición | Validar destinos contra phishing/malware antes de activar el `slug` | Mitiga redirecciones maliciosas en QR dinámicos |

### 20.11. Fases de implementación (Fase 2)

| # | Fase | Entregables principales | Criterio de finalización |
| --- | --- | --- | --- |
| **D1** | Infraestructura AWS y base NestJS | Repo `generarunqr-api`, Prisma + PostgreSQL en RDS, `customHttp.yml` en Amplify, `AuthModule`, filtro RFC 9457 | API desplegada, `/docs` accesible, login/registro con cookies `HttpOnly` |
| **D2** | CRUD de QR dinámicos y redirección | `QrDynamicModule`, `RedirectModule` (`GET /:slug`), caché de slugs, invalidación al editar | Editar destino y confirmar redirección sin regenerar la imagen |
| **D3** | Analítica enriquecida y cumplimiento legal | `AnalyticsModule`, `@RealIp()`, GeoIP/ISP, parser UA, filtro de bots, cron de retención 90 días y CSV | Dashboard muestra IP, geo, SO, navegador y separa tráfico humano vs. bots |
| **D4** | Mini-landings, S3 y marcos CTA | `StorageModule` (URLs prefirmadas), `LandingPagesModule` (`vCard Plus`, `Menú PDF`, `Multi-enlace`) | Subir PDF, actualizarlo y comprobar que el QR sigue mostrando la nueva versión |
| **D5** | Seguridad, cuotas y lanzamiento | `SafeBrowsingService`, `@nestjs/throttler`, pasarela de pagos y pruebas de carga | Bloqueo de URLs maliciosas y prueba de latencia `≤ 150 ms p95` superada |

---

*Fin del documento.*

# GenerarUnQR — PRD de Evolución: QR Dinámicos (Fase 2)

| Campo                  | Valor                                                                                                                                                                   |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Producto               | GenerarUnQR                                                                                                                                                             |
| Documento              | Product Requirements Document (PRD) — Benchmark Competitivo y Fase 2 (QR Dinámicos)                                                                                   |
| Fase                   | Fase 2 — QR Dinámicos, Analítica Avanzada de Escaneos y Cuentas                                                                                                      |
| Versión               | 1.1                                                                                                                                                                     |
| Estado                 | Borrador actualizado con stack técnico y definiciones de producto                                                                                                      |
| Última actualización | 23/12/2026                                                                                                                                                              |
| Aprobadores            | Pendiente                                                                                                                                                               |
| Prerrequisito          | Lanzamiento y estabilización del MVP Fase 1 (`docs/GENERARUNQR-PRD-MVP-PHASE-1.md`, QR Estáticos 100 % gratuitos y sin registro)                                    |
| Archivo                | `docs/GENERARUNQR-PRD-DYNAMIC-PHASE-2.md`                                                                                                                             |
| Stack confirmado       | Frontend: Next.js · Backend: **NestJS** · Hosting / Despliegue: **AWS Amplify**                                                                           |
| Ámbito                | Definición de producto para incorporar QR dinámicos, panel de gestión y analítica detallada de escaneos, con flujos independientes respecto al generador estático. |

---

## 1. Historial de cambios

| Versión | Fecha      | Descripción                                                                                                                                                                                                                                                                                                                                          |
| -------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1.0      | 23/12/2026 | Primera versión con benchmark competitivo (QR.io, QR TIGER, TheQRCode.io), alcance MoSCoW, analítica básica y modelo ético.                                                                                                                                                                                                                       |
| 1.1      | 23/12/2026 | Incorpora decisiones confirmadas: se elimina la conversión de QR estático a dinámico (flujos separados); se habilita el almacenamiento de IP y analítica enriquecida de escaneos bajo requisitos legales (GDPR / Ley 25.326 Argentina); se fija **NestJS** como framework de backend y **AWS Amplify** como plataforma de despliegue. |

---

## 2. Benchmark competitivo: Análisis de QR.io y el mercado

Para diseñar el módulo de QR dinámicos de **GenerarUnQR**, se analizaron las funcionalidades, modelos de negocio y fricciones reportadas por usuarios reales de **QR.io** frente a alternativas como **QR TIGER** y **TheQRCode.io**.

### 2.1. Radiografía de QR.io

| Dimensión                       | Implementación en QR.io                                                                                                                                                                    | Fortalezas                                                                                       | Debilidades y quejas críticas de usuarios                                                                                              |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| **Flujo de creación**     | Permite diseñar el QR en la *home* sin cuenta, pero exige registro al descargar e inicia un *trial* de 7 días sin advertirlo con claridad.                                            | Baja fricción inicial en el editor visual; vista previa atractiva con marcos y CTA.             | **Patrón oscuro (*dark pattern*):** crea QR dinámicos por defecto haciéndolos pasar por «gratis».                          |
| **Ciclo de vida del QR**   | Al terminar los 7 días de prueba, **pausa/desactiva todos los QR dinámicos** y muestra una pantalla de bloqueo al escanear hasta pagar suscripción (~$35–$39.99/mes o $350/año). | Retención forzada para quienes ya imprimieron folletos o cartelería.                           | Destruye la confianza de marca (quejas por «extorsión» tras imprimir material físico).                                              |
| **Tipos dinámicos**       | ~14 tipos: URL dinámica, vCard Plus / landing page sin código, menú digital, PDF, galería de imágenes, redes sociales (link-in-bio), WiFi, WhatsApp, email, SMS, llamada, eventos.     | Permite alojar contenido (mini-landing pages y formularios) sin que el usuario tenga web propia. | Faltan soluciones específicas como Google Reviews o ubicación directa; interfaz de administración percibida como anticuada.          |
| **Personalización**       | Colores sólidos y gradientes, formas de módulos, ojos, marcos con texto CTA («Escanéame»), logotipo central y plantillas guardables.                                                   | Los marcos con CTA aumentan la tasa de escaneo en material impreso.                              | Algunas opciones visuales quedan bloqueadas detrás del *paywall*.                                                                    |
| **Dashboard y gestión**   | Panel con listado de códigos, edición de destino en tiempo real, duplicación de QR, carpetas/campañas y generación masiva (*bulk* CSV).                                              | Gestión centralizada para agencias y comercios con múltiples sucursales.                       | Faltan controles avanzados de campaña presentes en QR TIGER (retargeting de píxeles, geolocalización, programación por fecha/hora). |
| **Analítica de escaneos** | Escaneos totales y únicos, evolución temporal (fecha/hora), ubicación geográfica (país/ciudad), dispositivo/SO y conexión con Google Analytics.                                       | Métricas claras y accionables para medir ROI en campañas impresas.                             | Se corta el acceso a métricas históricas en cuanto vence el *trial* de 7 días.                                                     |
| **Seguridad y API**        | Protección con contraseña (limitada según plan), gestión de expiración y acceso vía API REST.                                                                                         | Permite integrar generación dinámica en sistemas externos.                                     | Cancelación y soporte técnico criticados por lentitud.                                                                                |

### 2.2. Comparativa resumida del mercado

| Característica                   | QR.io                          | QR TIGER                                     | TheQRCode.io                                         | **Oportunidad para GenerarUnQR**                                                                                 |
| --------------------------------- | ------------------------------ | -------------------------------------------- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **QR Estáticos**           | Ocultos tras flujo dinámico   | Gratis e ilimitados                          | Gratis e ilimitados                                  | **100 % gratis, sin cuenta, jamás caducan (Fase 1)**                                                            |
| **Plan gratuito dinámico** | Solo 7 días (luego se apagan) | 3 dinámicos (500 escaneos, con logo pop-up) | 1 dinámico gratis para siempre (1.000 escaneos/mes) | **Transparencia radical:** 2 QR dinámicos gratis sin expiración de tiempo + aviso explícito antes de imprimir |
| **Precio entrada**          | ~$35–$39.99 / mes             | ~$7–$16 / mes                               | $9 / mes (100 QRs)                                   | **Precio accesible regionalizado** (USD y moneda local/Mercado Pago para LATAM)                                  |
| **Diferencial clave**       | Landing pages sin código      | Retargeting, GPS, expiración                | API developer-friendly                               | **Analítica granular legal + transparencia ética + velocidad**                                                 |

---

## 3. Resumen ejecutivo (Fase 2)

### 3.1. Problema

Los comercios, emprendedores y equipos de marketing que crean códigos QR para campañas impresas o de largo plazo enfrentan dos limitaciones:

1. Si el enlace, menú, catálogo o número de WhatsApp cambia, deben reimprimir toda la cartelería.
2. No tienen visibilidad real sobre quién, cuándo, desde dónde ni con qué dispositivo escanean sus códigos.

Al buscar alternativas como QR.io, se topan con precios elevados (~$35–$40/mes), interfaces en inglés y prácticas engañosas donde los códigos dejan de funcionar a los 7 días.

### 3.2. Solución propuesta

Incorporar en **GenerarUnQR** un módulo independiente de **QR Dinámicos** (separado del generador estático de la Fase 1) respaldado por un backend en **NestJS** y desplegado en **AWS Amplify**. El módulo incluye panel de gestión, edición de destino en tiempo real, *mini-landing pages* sin código y **analítica detallada de escaneos** (incluida dirección IP y metadatos técnicos bajo cumplimiento legal).

**Propuesta de valor de Fase 2:**

> Imprime una vez, actualiza cuando quieras y conoce en detalle cada escaneo. Sin trampas ni códigos que caducan por sorpresa.

### 3.3. Principio de separación de flujos

- **No existirá conversión de QR Estático a QR Dinámico.**
- El generador estático (Fase 1) y el creador dinámico (Fase 2) son dos experiencias claramente diferenciadas en la navegación:
  - `/`: Generador de QR Estáticos (100 % en cliente, sin cuenta, sin backend).
  - `/dinamicos` y `/dashboard`: Creación y gestión de QR Dinámicos (requiere cuenta, gestionados en NestJS).

### 3.4. Criterios de éxito (KPIs objetivos)

| # | KPI                                          | Definición operativa                                                                                  | Objetivo inicial |
| - | -------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ---------------- |
| 1 | **Latencia de redirección (p95)**     | Tiempo desde la petición HTTP al short-link hasta respuesta `302` desde el servicio de redirección | ≤ 150 ms        |
| 2 | **Activación dinámica**              | Usuarios registrados que crean y registran al menos 1 escaneo en 7 días                               | ≥ 60 %          |
| 3 | **Disponibilidad del redireccionador** | Uptime mensual del servicio de resolución de enlaces cortos                                           | ≥ 99,9 %        |
| 4 | **Completitud de analítica**          | Escaneos registrados con metadatos (IP, SO, navegador, GeoIP) sobre el total de redirecciones exitosas | ≥ 99 %          |
| 5 | **Retención a 90 días (pagos)**      | Suscriptores activos al mes 3 / suscriptores nuevos                                                    | ≥ 75 %          |

---

## 4. Experiencia de usuario y funcionalidad

### 4.1. Alcance MoSCoW (Fase 2)

| Prioridad                        | Elementos                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Must Have**              | Autenticación (Email + Google OAuth); creación independiente de QR dinámicos (URL, WhatsApp, vCard Plus, PDF/Menú, Multi-enlace); edición de destino sin cambiar el patrón del QR; backend NestJS de redirección y API REST; dashboard con búsqueda, estado (activo/pausado) y carpetas; **analítica detallada de escaneos** (IP, totales, únicos, fecha/hora, país/ciudad, región, ISP, SO, dispositivo, navegador, idioma, *referrer*, UTM); exportación PNG/SVG/PDF con marcos CTA; aviso de privacidad/cumplimiento legal para registro de IP; despliegue en AWS Amplify. |
| **Should Have**            | Constructor visual de *Mini-Landing Pages* sin código (Menú, vCard Plus y Link-in-Bio); protección de QR con contraseña/PIN; programación de fechas de activación y expiración; filtros avanzados y exportación CSV/Excel de logs de escaneos; duplicación de QR; detección básica de bots/escáneres automáticos.                                                                                                                                                                                                                                                                   |
| **Could Have**             | Generación masiva (*Bulk*) vía CSV; API REST pública con *API Keys*; píxeles de retargeting (Meta Pixel / Google Tag); subdominios personalizados (`qr.tumarca.com`).                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **Won't Have (en Fase 2)** | Conversión de QR estático a dinámico; app móvil nativa propia (escáner); white-label completo para agencias.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |

### 4.2. Tipos de QR Dinámicos soportados

Todos los QR dinámicos codifican una URL corta gestionada por GenerarUnQR (ej. `https://gqr.to/<slug>` o `https://qr.generarunqr.com/<slug>`), manteniendo una matriz simple y altamente escaneable incluso con logotipo.

| Tipo Dinámico                       | Qué gestiona el usuario en el panel                                                                                 | Comportamiento al escanear                                                               |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| **URL Dinámica**              | URL de destino + parámetros UTM opcionales.                                                                         | Registra el escaneo y redirige (`302`) a la URL configurada. Editable infinitas veces. |
| **WhatsApp Dinámico**         | Teléfono activo + mensaje predefinido (permite rotar agentes o números).                                           | Registra el escaneo y redirige a `https://wa.me/<num>?text=<msg>`.                     |
| **vCard Plus (Contacto)**      | Foto, nombre, empresa, múltiples teléfonos, redes, web y botón «Guardar contacto» (`.vcf` generado al vuelo). | Abre una tarjeta digital responsive alojada en GenerarUnQR + descarga de vCard 3.0.      |
| **Menú / Catálogo / PDF**    | Carga de archivo PDF (hasta 15 MB) o reemplazo por nueva versión sin cambiar el QR.                                 | Muestra visor rápido móvil o descarga directa del PDF actualizado.                     |
| **Multi-Enlace (Bio / Redes)** | Lista editable de botones (Instagram, TikTok, Web, Maps, WhatsApp) con tema visual.                                  | Abre una *landing page* ligera optimizada para móvil.                                 |

### 4.3. Personalización avanzada (Marcos con CTA)

- **Plantillas de marco:** Sin marco (por defecto), borde inferior con texto, bocadillo superior, tarjeta de escaneo.
- **Texto CTA editable:** hasta 25 caracteres (ej. *«Escanéame»*, *«Ver Menú»*, *«Contáctanos»*).
- **Plantillas de estilo guardables:** el usuario autenticado puede guardar su combinación de colores, patrón, ojos, marco y logotipo como «Estilo de marca».

### 4.4. Dashboard y gestión de campañas

El panel (`/dashboard`) permite:

1. **Listado y métricas rápidas:** miniatura del QR, nombre interno, tipo, carpeta/campaña, fecha de creación, total de escaneos, escaneos únicos, estado (`Activo` / `Pausado`) y acciones rápidas (*Editar destino*, *Ver estadísticas*, *Descargar*, *Duplicar*).
2. **Carpetas/campañas:** agrupar códigos por cliente, sucursal o evento.
3. **Controles de ciclo de vida:**
   - Pausar/reactivar manualmente un QR.
   - Programar fecha/hora de inicio y expiración con URL alternativa al vencer.
   - Activar protección con contraseña antes de redirigir.

### 4.5. Analítica detallada de escaneos (incluyendo IP y datos técnicos)

Cada QR dinámico cuenta con una vista de analítica (`/dashboard/qr/[id]/analytics`) con filtros por rango de fechas, país, dispositivo y tipo de tráfico (humano vs. bot), además de exportación a CSV:

| Grupo de datos                       | Campos registrados y mostrados al creador del QR                                                                                                                                                                                           |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Red e IP**                   | **Dirección IP de origen** (IPv4/IPv6; ver marco legal en §6), versión IP, **ISP / Operador** (si está disponible vía base GeoIP/ASN) y marca de proxy/VPN si aplica.                                                     |
| **Conteo y frecuencia**        | Escaneos totales, escaneos únicos (por combinación IP + User-Agent en ventana de 24 h), tasa de escaneos repetidos.                                                                                                                      |
| **Tiempo**                     | Fecha y hora exacta (UTC y zona horaria del creador), serie temporal por día y mapa de calor por hora/día de la semana.                                                                                                                  |
| **Geolocalización (sin GPS)** | País, provincia/región, ciudad, código postal aproximado y zona horaria estimada por IP.                                                                                                                                                |
| **Dispositivo y entorno**      | Tipo de dispositivo (móvil, tablet, escritorio), marca/modelo (si el User-Agent lo expone), Sistema Operativo y versión, navegador/app escáner (ej. Chrome, Safari, cámara nativa, WhatsApp) e idioma preferido (`Accept-Language`). |
| **Contexto de tráfico**       | Cabecera `Referer`, parámetros UTM heredados o agregados (`utm_source`, `utm_medium`, `utm_campaign`), y filtro automático de bots/rastreadores (para no inflar métricas con previsualizaciones de links).                      |

### 4.6. Requisitos funcionales clave (Fase 2)

| ID               | Nombre                                      | Descripción y criterios de aceptación                                                                                                                                                                            | Prioridad |
| ---------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------- |
| **FR-201** | Separación de flujos Estático / Dinámico | La navegación separa claramente `/` (estáticos, sin cuenta) de `/dinamicos` (dinámicos, con cuenta). No existe botón ni flujo de conversión de un QR estático a dinámico.                               | Must      |
| **FR-202** | Resolución y redirección en NestJS        | Al recibir `GET /:slug`, el endpoint de NestJS consulta el QR activo (con caché), dispara el registro asíncrono del evento de escaneo con todos los metadatos y devuelve `302 Found` al destino.             | Must      |
| **FR-203** | Edición de destino en tiempo real          | Al guardar un nuevo destino en el dashboard, la caché del `slug` se invalida de inmediato y los siguientes escaneos apuntan al nuevo destino sin alterar la imagen del QR.                                      | Must      |
| **FR-204** | Gestión de estado y respaldo               | Si un QR es pausado por el usuario o alcanza el límite del plan, muestra una página informativa limpia y permite configurar una URL de respaldo (*fallback*).                                                  | Must      |
| **FR-205** | Captura de IP y metadatos técnicos         | Cada escaneo registra IP (extrayendo correctamente `X-Forwarded-For` / cabecera real del proxy de AWS), User-Agent parseado, idioma, `Referer`, GeoIP (país, región, ciudad, ISP) y timestamp.               | Must      |
| **FR-206** | Tabla de historial de escaneos (Log)        | El creador puede consultar en el dashboard el listado paginado de escaneos individuales con IP (completa o enmascarada según plan/configuración de privacidad), ubicación, dispositivo, navegador y fecha/hora. | Must      |
| **FR-207** | Constructor de Mini-Landing                 | Permite crear y publicar páginas alojadas (`vCard Plus`, `Menú PDF`, `Multi-enlace`) con título, descripción, imagen de portada, colores de marca y bloques de acción.                                  | Should    |
| **FR-208** | Protección con contraseña                 | Si está activa, `GET /:slug` renderiza un formulario que valida la contraseña en NestJS antes de redirigir.                                                                                                    | Should    |
| **FR-209** | Exportación de reportes                    | El usuario puede exportar tanto los resúmenes agregados como el log detallado de escaneos en formato CSV.                                                                                                         | Should    |

---

## 5. Arquitectura técnica y despliegue (NestJS + AWS Amplify)

### 5.1. Stack y despliegue

- **Frontend:** Next.js (App Router) desplegado en **AWS Amplify Hosting** (SSR/SSG integrado con CI/CD desde el repositorio Git).
- **Backend:** **NestJS** (TypeScript) estructurado en módulos (`AuthModule`, `QrDynamicModule`, `RedirectModule`, `AnalyticsModule`, `LandingPagesModule`, `BillingModule`, `StorageModule`).
- **Infraestructura en AWS Amplify:**
  - Frontend Next.js y pipeline de despliegue gestionados en AWS Amplify.
  - Backend NestJS integrado mediante **AWS Amplify (Gen 2 / Custom Container o Amplify + API Gateway / App Runner / Lambda adapter según tráfico)** para exponer tanto la API REST (`/api/v1/*`) como el endpoint público de redirección (`/:slug`).
  - *Nota técnica:* dado que NestJS con `@fastify/adapter` o `@nestjs/platform-express` puede empaquetarse con `@codegenie/serverless-express` (para Lambda) o como contenedor Docker (para ECS/App Runner detrás de CloudFront), en el documento de arquitectura se evaluará la opción con menor *cold start* para mantener la redirección ≤ 150 ms p95.
- **Base de datos y almacenamiento:**
  - Base relacional (PostgreSQL en Amazon RDS / Aurora Serverless o Supabase) para usuarios, QRs, carpetas, *landing pages* y suscripciones.
  - Tabla de eventos de escaneo particionada por fecha (o TimescaleDB) para consultas analíticas rápidas.
  - Almacenamiento de objetos (Amazon S3 via Amplify Storage) para logotipos de marca y archivos PDF de menús/catálogos.

```mermaid
flowchart LR
  Scanner["Teléfono escanea QR"] --> CF["AWS CloudFront / Amplify"]
  CF --> Redirect["NestJS RedirectModule (/:slug)"]
  Redirect --> Cache[("Caché / PostgreSQL")]
  Redirect -- "302 Redirect" --> Destino["URL / Mini-Landing / PDF (S3)"]
  Redirect -. "Registro asíncrono" .-> Analytics["NestJS AnalyticsModule"]
  Analytics --> GeoIP["Resolver GeoIP / ISP"]
  GeoIP --> DB[("PostgreSQL (scan_events)")]
  User["Usuario en Dashboard"] --> Web["Next.js (AWS Amplify)"]
  Web --> API["NestJS API REST"]
  API --> DB
```

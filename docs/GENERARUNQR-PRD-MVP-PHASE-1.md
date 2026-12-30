# GenerarUnQR — PRD del MVP (Fase 1)

| Campo                | Valor                                                                                                                                                                                                               |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Producto             | GenerarUnQR                                                                                                                                                                                                         |
| Documento            | Product Requirements Document (PRD)                                                                                                                                                                                 |
| Fase                 | MVP — Fase 1                                                                                                                                                                                                        |
| Versión              | 1.2                                                                                                                                                                                                                 |
| Estado               | Completado — Fase 1 implementada y aprobada                                                                                                                                                                         |
| Última actualización | 30/12/2026                                                                                                                                                                                                          |
| Aprobadores          | Aprobado                                                                                                                                                                                                            |
| Reemplaza a          | Versión 1.1 (misma fecha)                                                                                                                                                                                           |
| Archivo              | `docs/GENERARUNQR-PRD-MVP-PHASE-1.md`                                                                                                                                                                               |
| Ámbito               | Definición de producto del MVP; no es especificación técnica ni de diseño                                                                                                                                           |
| Método               | Columna vertebral de la skill `prd` (Resumen ejecutivo → UX y funcionalidad → Requisitos de IA → Especificaciones técnicas → Riesgos y roadmap), con trazabilidad `FR` / `NFR` / `US`, alcance MoSCoW y checklists. |

---

## 1. Información del documento y control de versiones

Esta sección registra la evolución del documento; la ficha de identificación figura en la cabecera.

### 1.1. Historial de cambios

| Versión | Fecha      | Descripción                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0.1     | 14/12/2026 | Primera versión, con 21 secciones descriptivas.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| 1.0     | 14/12/2026 | Reestructuración según la skill `prd`: resumen ejecutivo con KPIs medibles, requisitos funcionales y no funcionales con criterios de aceptación verificables, flujos Mermaid, requisitos de IA descartados de forma explícita, especificaciones técnicas, riesgos con probabilidad/impacto/mitigación, roadmap por hitos y checklist de lanzamiento. Se fijan valores provisionales donde la versión 0.1 dejaba decisiones abiertas; todos están marcados como tales.                                                                                                                                                      |
| 1.1     | 14/12/2026 | Incorpora las decisiones aprobadas el 14/12/2026 y registradas en `docs/03-technical/GENERARUNQR-TECHNICAL-ARCHITECTURE-DECISIONS.md` §18.3 (D-01 a D-04): tamaño de PDF como ancho total del símbolo con zona de silencio incluida, en A4 y a escala 100 %; vCard 3.0 con su mapeo de campos y escape; mapeo de seguridad WiFi (WPA/WPA2/WPA3 → `WPA`, WEP heredado, abierta sin contraseña); y normalización de URL con `https://` implícito. Se actualizan 3.3, 3.4, 3.6, requisitos funcionales, criterios de QA, decisiones confirmadas y preguntas abiertas. No cambia el alcance, los KPIs ni el modelo de negocio. |
| 1.2     | 30/12/2026 | Marca la Fase 1 como completada. Todos los requisitos Must de §3.2 implementados y verificados (siete tipos, validaciones, personalización, descarga PNG/SVG/PDF, responsive, SEO técnico, analítica Umami, slots publicitarios). Decisiones Q-02 a Q-13 cerradas en §8.4. Dominio generateunqr.com confirmado. metadataBase unificado en layout.tsx y page.tsx mediante config.appUrl. Archivado como referencia; el PRD deja de recibir cambios salvo nuevas versiones deliberadas.                                                                                                                                      |

### 1.2. Convenciones

- **Debe (Must):** obligatorio para el lanzamiento; su incumplimiento bloquea la salida.
- **Debería (Should):** prioridad alta, no bloqueante.
- **Podría (Could):** mejora opcional; solo si no compromete el alcance.
- **No se hará (Won't):** excluido explícitamente de la Fase 1.
- Los valores numéricos de rendimiento y producto son **objetivos propuestos**, no resultados medidos.
- Los valores marcados como **(provisional)** son decisiones de producto propuestas que deben confirmarse en el Hito 1 antes de implementarse. No quedan valores provisionales sin resolver en el alcance de la Fase 1: todas las decisiones abiertas se cerraron en la versión 1.2.
- Los valores marcados como **(aprobado)** fueron confirmados por Producto el 14/12/2026; su desarrollo técnico consta en `docs/03-technical/GENERARUNQR-TECHNICAL-ARCHITECTURE-DECISIONS.md` §18.3. No se modifican sin aprobación y sin actualizar ambos documentos.
- No se incluyen estadísticas de mercado, métricas de competidores ni proyecciones de ingresos: no existe investigación cuantitativa validada que las respalde.

---

## 2. Resumen ejecutivo

### 2.1. Problema

Quien necesita un código QR (un enlace, una red WiFi, un contacto, un canal de WhatsApp) suele encontrarse con herramientas que exigen registro, limitan la descarga gratuita, mezclan funciones pagas con gratuitas o dificultan la personalización. La tarea —crear un QR legible y descargarlo— debería resolverse en menos de dos minutos y sin cuenta.

### 2.2. Solución propuesta

GenerarUnQR es una aplicación web gratuita, sin registro, que genera y personaliza códigos QR **estáticos** íntegramente en el navegador. El usuario elige uno de siete tipos, introduce los datos, ve un resultado en vivo, ajusta el estilo con protección de legibilidad y descarga PNG, SVG o PDF.

El modelo se sostiene con publicidad no intrusiva (posible Google AdSense) y adquisición orgánica vía SEO. Ninguna función esencial queda detrás de un anuncio, un registro o un pago.

**Propuesta de valor oficial:**

> Crea códigos QR personalizados en segundos. Gratis, fácil y listo para descargar.

### 2.3. Visión

Convertirse en la herramienta de referencia en español para crear códigos QR estáticos de forma gratuita, rápida y sin registro, manteniendo la legibilidad como criterio no negociable.

### 2.4. Criterios de éxito

Todos son **objetivos iniciales** que se validarán con datos reales de uso y ajustarán después del lanzamiento.

| #   | KPI                                       | Definición operativa                                                                          | Objetivo inicial           |
| --- | ----------------------------------------- | --------------------------------------------------------------------------------------------- | -------------------------- |
| 1   | Tasa de finalización                      | Sesiones con ≥ 1 descarga exitosa / sesiones con ≥ 1 QR generado                              | ≥ 40 %                     |
| 2   | Generación válida al primer intento       | Generaciones válidas / intentos de generación                                                 | ≥ 90 %                     |
| 3   | Legibilidad                               | Fallos en la matriz de escaneo acordada (5 lectores × 3 dispositivos) con estilos por defecto | 0 fallos                   |
| 4   | Core Web Vitals (p75, móvil y escritorio) | LCP / INP / CLS                                                                               | ≤ 2,5 s / ≤ 200 ms / ≤ 0,1 |
| 5   | Accesibilidad                             | Flujo completo por teclado y contraste WCAG 2.2 AA                                            | Sin excepciones            |

No se fijan objetivos de tráfico, ingresos ni retención hasta disponer de una línea base real.

### 2.5. Límites del MVP en una frase

**Incluye:** siete tipos estáticos, personalización visual acotada, vista previa fiel, exportación PNG/SVG/PDF, responsive, SEO técnico, medición esencial y espacios publicitarios reservados.
**No incluye:** cuentas, historial, QR dinámicos, seguimiento de escaneos, generación masiva, API, planes de pago ni colaboración.

## 3. Experiencia de usuario y funcionalidad

### 3.1. Personas y priorización

Perfiles de trabajo hipotéticos, derivados de los segmentos previstos. Deben validarse con investigación o datos de uso; no son segmentos confirmados.

| Prioridad | Persona                            | Perfil                                                   | Objetivos                                                          | Problemas                                                                 | Motivación                                                              | Frecuencia estimada              | Tipos relevantes                     | Criterio de éxito                                     |
| --------- | ---------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------- | ----------------------------------------------------------------------- | -------------------------------- | ------------------------------------ | ----------------------------------------------------- |
| 1         | Pequeño negocio o emprendimiento   | Comercio, restaurante, servicio local o marca incipiente | Compartir menú, catálogo, ubicación, WhatsApp o datos de contacto  | Necesita una solución rápida y económica; no quiere configurar una cuenta | Poner un QR en un soporte físico o digital sin depender de un diseñador | Ocasional, con picos en campañas | URL, WhatsApp, WiFi, teléfono, vCard | QR legible, descargado e impreso sin asistencia       |
| 2         | Usuario individual                 | Persona que resuelve una necesidad puntual               | Compartir un enlace, un texto, datos de contacto o el WiFi de casa | No quiere registrarse ni aprender una herramienta compleja                | Resolver la tarea en pocos pasos desde el móvil                         | Ocasional                        | URL, WiFi, texto, email, vCard       | Completar generación y descarga en menos de 2 minutos |
| 3         | Profesional o creador de contenido | Independiente, creador o integrante de marketing         | Incorporar un QR personalizado en materiales digitales o impresos  | Necesita control de apariencia y archivos utilizables                     | Coherencia de marca y calidad de impresión                              | Ocasional o recurrente           | URL, WhatsApp, email, vCard          | Descargar el formato y la calidad adecuados           |

**Implicación de priorización:** el flujo móvil y la claridad del formulario se optimizan para las personas 1 y 2; la personalización y el SVG/PDF cubren a la persona 3 sin convertirse en requisito bloqueante de la primera versión.

### 3.2. Alcance MoSCoW

| Prioridad       | Elementos                                                                                                                                                                                                                                                                                                                                                                                          |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Must Have**   | Siete tipos de QR estáticos; formularios y validaciones; generación en el navegador; vista previa en vivo; colores de primer plano y fondo con control de contraste; tamaño y margen; descarga PNG, SVG y PDF; diseño responsive; estados vacío, inválido, generando, error y éxito; accesibilidad AA del flujo principal; privacidad de datos; SEO técnico; espacios publicitarios no intrusivos. |
| **Should Have** | Presets de color; patrones de módulos; estilos de esquina; carga, sustitución y eliminación de logotipo; advertencias de legibilidad; analítica de eventos; FAQ visible.                                                                                                                                                                                                                           |
| **Could Have**  | Restablecer estilo a valores iniciales; patrones y estilos adicionales; textos de ayuda contextual ampliados.                                                                                                                                                                                                                                                                                      |
| **Won't Have**  | QR dinámicos; edición del destino; cuentas, login o dashboard; historial; almacenamiento en la nube; analíticas de escaneo; generación masiva; API; colaboración; suscripciones; white-label; gestión de campañas.                                                                                                                                                                                 |

Cualquier elemento marcado como _Won't_ requiere una decisión explícita de alcance y una nueva versión de este documento.

### 3.3. Tipos de QR incluidos

Los siete tipos comparten el mismo flujo (selección → formulario → validación → generación → personalización → descarga). Los límites de longitud son **propuestas iniciales (provisional)** alineadas con la capacidad práctica de un QR y con los estándares citados; se confirman en el Hito 1. Los formatos de payload, la normalización de URL, el mapeo de seguridad WiFi y el formato vCard 3.0 están **aprobados** desde el 14/12/2026. En todos los tipos, si el payload resultante supera la capacidad del QR, la generación se bloquea con un mensaje específico que indica qué reducir; nunca se genera un código truncado.

#### 3.3.1. URL

| Aspecto                 | Requisito                                                                                                                                                                                                                                                                                                                             |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Propósito               | Codificar una dirección web.                                                                                                                                                                                                                                                                                                          |
| Entradas                | Campo «URL».                                                                                                                                                                                                                                                                                                                          |
| Obligatorios            | URL.                                                                                                                                                                                                                                                                                                                                  |
| Opcionales              | Ninguno en el MVP.                                                                                                                                                                                                                                                                                                                    |
| Validación              | **Aprobado:** conserva `http://` y `https://` tal como se introducen; si falta esquema, antepone `https://`; valida la URL resultante; no modifica ruta, parámetros ni fragmento; rechaza `javascript:`, `data:`, `file:`, `ftp:`, `mailto:`, `tel:` y cualquier esquema no web; máximo 2048 caracteres; recorta espacios exteriores. |
| Contenido del QR        | URL normalizada (esquema + host + ruta + query + fragmento) sin alterar sus componentes significativos.                                                                                                                                                                                                                               |
| Errores                 | Vacío; formato inválido; esquema no admitido; longitud excedida.                                                                                                                                                                                                                                                                      |
| Criterios de aceptación | Al escanear, el lector abre exactamente la URL normalizada; una URL con esquema no admitido nunca genera QR; los cuatro casos de normalización y el rechazo de la tabla siguiente producen el resultado indicado.                                                                                                                     |

Ejemplos de normalización **(aprobado)**:

| Entrada                | Payload generado               |
| ---------------------- | ------------------------------ |
| `www.ejemplo.com`      | `https://www.ejemplo.com`      |
| `ejemplo.com/contacto` | `https://ejemplo.com/contacto` |
| `http://ejemplo.com`   | `http://ejemplo.com`           |
| `https://ejemplo.com`  | `https://ejemplo.com`          |
| `javascript:alert(1)`  | Rechazado                      |

#### 3.3.2. WiFi

| Aspecto                 | Requisito                                                                                                                                                                                                                                                                                                                                                                                               |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Propósito               | Compartir credenciales de una red inalámbrica.                                                                                                                                                                                                                                                                                                                                                          |
| Entradas                | SSID, seguridad, contraseña, red oculta.                                                                                                                                                                                                                                                                                                                                                                |
| Obligatorios            | SSID y tipo de seguridad.                                                                                                                                                                                                                                                                                                                                                                               |
| Opcionales              | Contraseña (obligatoria en WPA y WEP; no aplica en red abierta); indicador de red oculta.                                                                                                                                                                                                                                                                                                               |
| Validación              | **Aprobado:** SSID de 1 a 32 bytes; seguridad ∈ {WPA (cubre WPA/WPA2/WPA3), WEP (compatibilidad heredada), abierta}; contraseña obligatoria y de 8 a 63 caracteres en WPA; obligatoria y no vacía (≤ 63) en WEP; no se pide en red abierta; indicador de red oculta; escape de `\`, `;`, `,`, `:` y `"` en SSID y contraseña; la contraseña nunca se registra en logs, analítica ni nombres de archivo. |
| Contenido del QR        | `WIFI:T:<WPA\|WEP\|nopass>;S:<ssid>;P:<contraseña>;H:<true/false>;;` (el campo de contraseña se omite en redes abiertas).                                                                                                                                                                                                                                                                               |
| Errores                 | SSID vacío; contraseña ausente o fuera de rango; caracteres no codificables en el conjunto admitido.                                                                                                                                                                                                                                                                                                    |
| Criterios de aceptación | Lectores de prueba (Android e iOS) reconocen la red y conectan con credenciales correctas; los caracteres especiales del SSID y la contraseña se conservan; WPA2 y WPA3 se reconocen con el identificador `WPA`; una red abierta no incluye `P:`; ninguna contraseña aparece en logs ni en el nombre del archivo.                                                                                       |

> **Aviso obligatorio en la interfaz:** el QR contiene credenciales; cualquiera que lo fotografíe puede leerlas con una aplicación compatible.

#### 3.3.3. WhatsApp

| Aspecto                 | Requisito                                                                                                                                          |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Propósito               | Abrir una conversación de WhatsApp con un número.                                                                                                  |
| Entradas                | Número con código de país; mensaje inicial.                                                                                                        |
| Obligatorios            | Número.                                                                                                                                            |
| Opcionales              | Mensaje.                                                                                                                                           |
| Validación              | Se eliminan espacios, guiones y paréntesis; se exige de 7 a 15 dígitos; el mensaje admite hasta 500 caracteres y se codifica con percent-encoding. |
| Contenido del QR        | `https://wa.me/<dígitos>?text=<mensaje codificado>` (sin `text` si no hay mensaje).                                                                |
| Errores                 | Número vacío, con letras o fuera de rango; mensaje que exceda el límite.                                                                           |
| Criterios de aceptación | El QR abre `wa.me` con el número y el mensaje correctos en un dispositivo con WhatsApp o navegador compatible.                                     |

> No se promete que WhatsApp esté instalado ni que la conversación se abra en todos los entornos.

#### 3.3.4. Teléfono

| Aspecto                 | Requisito                                                                                                             |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Propósito               | Facilitar una llamada telefónica.                                                                                     |
| Entradas                | Campo «Número de teléfono».                                                                                           |
| Obligatorios            | Número.                                                                                                               |
| Opcionales              | Ninguno en el MVP.                                                                                                    |
| Validación              | Se eliminan espacios, guiones y paréntesis; se exigen de 7 a 15 dígitos; se recomienda incluir prefijo internacional. |
| Contenido del QR        | `tel:+<dígitos>` cuando el número incluye prefijo internacional; `tel:<dígitos>` en caso contrario.                   |
| Errores                 | Número vacío, con letras o fuera de rango.                                                                            |
| Criterios de aceptación | Un lector compatible ofrece la acción de llamada con el número correcto.                                              |

#### 3.3.5. Texto

| Aspecto                 | Requisito                                                                                                                                                                         |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Propósito               | Compartir texto libre.                                                                                                                                                            |
| Entradas                | Área de texto.                                                                                                                                                                    |
| Obligatorios            | Texto.                                                                                                                                                                            |
| Opcionales              | Ninguno.                                                                                                                                                                          |
| Validación              | No vacío ni compuesto solo por espacios; máximo 1000 caracteres con contador visible; UTF-8 (acentos, emojis y alfabetos no latinos se codifican; su lectura depende del lector). |
| Contenido del QR        | Texto introducido, preservando saltos de línea y caracteres.                                                                                                                      |
| Errores                 | Vacío; longitud superior al límite.                                                                                                                                               |
| Criterios de aceptación | Al escanear, el lector muestra el texto sin pérdida de caracteres admitidos; el contador refleja el consumo real.                                                                 |

#### 3.3.6. Email

| Aspecto                 | Requisito                                                                                                                                             |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Propósito               | Preparar un correo electrónico.                                                                                                                       |
| Entradas                | Destinatario, asunto, cuerpo.                                                                                                                         |
| Obligatorios            | Destinatario.                                                                                                                                         |
| Opcionales              | Asunto (máx. 100 caracteres) y cuerpo (máx. 500).                                                                                                     |
| Validación              | Formato razonable de email (parte local@dominio con punto y TLD de 2+ caracteres); longitud total ≤ 254; parámetros codificados con percent-encoding. |
| Contenido del QR        | `mailto:<destinatario>?subject=<asunto>&body=<cuerpo>` (omite parámetros vacíos).                                                                     |
| Errores                 | Email vacío o inválido; asunto o cuerpo fuera de límite.                                                                                              |
| Criterios de aceptación | El cliente de correo abre un borrador con destinatario, asunto y cuerpo correctos.                                                                    |

#### 3.3.7. vCard / Contacto

| Aspecto                 | Requisito                                                                                                                                                                                                                                                                                                                                                   |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Propósito               | Compartir datos de contacto.                                                                                                                                                                                                                                                                                                                                |
| Entradas                | Nombre, apellido, teléfono, email, organización, cargo, sitio web, dirección.                                                                                                                                                                                                                                                                               |
| Obligatorios            | Nombre (se emiten `N` y `FN`).                                                                                                                                                                                                                                                                                                                              |
| Opcionales              | Apellido, teléfono, email, organización, cargo, sitio web, dirección.                                                                                                                                                                                                                                                                                       |
| Validación              | **Aprobado:** nombre de 1 a 100 caracteres; email, teléfono y URL validados con las mismas reglas de sus tipos; límite de 200 caracteres por campo de texto libre; UTF-8; escape de `\`, `;`, `,` y saltos de línea según RFC 2426; los campos opcionales vacíos se omiten (no se emiten propiedades vacías); los valores largos se pliegan según RFC 2426. |
| Contenido del QR        | vCard **3.0** con `BEGIN:VCARD`, `VERSION:3.0`, `N`, `FN` y `END:VCARD`; solo los campos informados; una tarjeta por QR.                                                                                                                                                                                                                                    |
| Errores                 | Nombre vacío; campo opcional con formato inválido; contenido no serializable.                                                                                                                                                                                                                                                                               |
| Criterios de aceptación | Contactos de Android e iOS guardan la tarjeta con los campos informados y sin campos vacíos ni caracteres corruptos; acentos, comas, punto y coma y saltos de línea se conservan; el formato `BEGIN:VCARD` / `VERSION:3.0` / `END:VCARD` es válido.                                                                                                         |

### 3.4. Personalización y reglas de legibilidad

| Función               | Requisito del MVP                                                                                      | Prioridad |
| --------------------- | ------------------------------------------------------------------------------------------------------ | --------- |
| Color de primer plano | Selector de color y entrada hexadecimal `#RRGGBB` validada.                                            | Must      |
| Color de fondo        | Selector de color y entrada hexadecimal `#RRGGBB` validada.                                            | Must      |
| Presets de color      | 6 combinaciones predefinidas con contraste verificado (por defecto negro/blanco).                      | Should    |
| Patrones de módulos   | 4 patrones: cuadrado (por defecto), redondeado, puntos y suave.                                        | Should    |
| Estilos de esquina    | 3 estilos: cuadrado (por defecto), redondeado y circular.                                              | Should    |
| Logotipo              | PNG, JPEG o WebP; ≤ 1 MB; ≤ 1024 × 1024 px; centrado; ≤ 20 % del área del QR; corrección de errores H. | Should    |
| Eliminar logotipo     | Quitar la imagen y volver a corrección de errores M.                                                   | Should    |
| Tamaño                | PNG: 256, 512, 1024, 2048 o 4096 px. PDF: 20, 40, 60, 100 o 150 mm **(aprobado)**. SVG: escalable.     | Must      |
| Margen                | Zona de silencio de 4 a 10 módulos; 4 por defecto; nunca inferior a 4.                                 | Must      |
| Restablecer estilo    | Volver a colores, patrón, esquinas, margen y tamaño iniciales.                                         | Could     |

**Reglas de legibilidad (obligatorias):**

1. La zona de silencio mínima es de **4 módulos** (ISO/IEC 18004); la interfaz no permite valores inferiores.
2. El contraste entre primer plano y fondo se calcula con la fórmula WCAG. Por debajo de **4,5:1** se muestra una advertencia textual; por debajo de **3:1**, o si el primer plano es más claro que el fondo, se **bloquea la descarga**.
3. El logotipo nunca supera el 20 % del área del QR y fuerza corrección de errores **H**. La validación de legibilidad se realiza con pruebas físicas, no solo visuales.
4. Los estados (advertencia, error, selección) se comunican con texto e icono, nunca solo con color.
5. Solo se habilitan patrones, esquinas y presets que superen la matriz de escaneo del apartado 7.3.
6. El producto no promete que todo diseño personalizado sea legible en cualquier dispositivo; lo advierte y limita las combinaciones de riesgo.
7. **PDF (aprobado):** la medida de 20/40/60/100/150 mm es el **ancho total del símbolo incluida la zona de silencio** (mínimo 4 módulos por lado); el símbolo es cuadrado, sin deformación, se centra en una hoja A4 y se exporta a **escala 100 %** (tamaño real, sin ajuste automático). El PDF debe mantener contraste y legibilidad suficientes para impresión.

### 3.5. Vista previa

La vista previa representa **exactamente** el QR exportable: colores, patrón, esquinas, logotipo, margen, tamaño y fondo.

| Estado          | Comportamiento esperado                                                                                      |
| --------------- | ------------------------------------------------------------------------------------------------------------ |
| Inicial         | Invitación clara a elegir tipo e introducir datos. Sin QR de ejemplo que pueda confundirse con un resultado. |
| Incompleto      | Indica qué campos faltan y conserva lo ya introducido.                                                       |
| Inválido        | Error junto al campo; el último QR válido, si existe, se marca como **«desactualizado»** y no como vigente.  |
| Generando       | Indicador solo si la operación supera 150 ms; sin bloquear la interfaz.                                      |
| Generado        | QR visible con las acciones de personalización y descarga habilitadas.                                       |
| Personalización | Actualización en ≤ 200 ms tras cada cambio válido.                                                           |
| Error           | Mensaje específico, con opción de corregir o reintentar sin perder configuración.                            |

En móvil, la vista previa es alcanzable sin desplazamiento horizontal y el botón de descarga permanece accesible mediante una barra fija inferior (ver FR-033).

### 3.6. Descargas

| Formato | Uso esperado                              | Requisitos                                                                                                                                                                                                                                                                                      |
| ------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PNG     | Documentos, redes sociales, aplicaciones. | PNG-24 con fondo y margen; tamaño 256, 512, 1024, 2048 o 4096 px; sin recortes; abre y decodifica correctamente.                                                                                                                                                                                |
| SVG     | Diseño, impresión y escalado.             | SVG autónomo con `viewBox`, sin referencias externas; logotipo embebido como `data:` URI; geometría fiel a la vista previa.                                                                                                                                                                     |
| PDF     | Compartir o imprimir.                     | PDF vectorial de una página A4, QR centrado, tamaño físico de 20, 40, 60, 100 o 150 mm como ancho total del símbolo con zona de silencio incluida, cuadrado y sin deformación, impreso a escala 100 % (sin ajuste automático); contraste y legibilidad suficientes; abre en visores habituales. |

Requisitos comunes:

- El usuario elige el formato de forma explícita; no hay descargas automáticas ni «trampas» de formato.
- Nombre de archivo: `generarunqr-<tipo>-<aaaammdd-hhmm>.<ext>`, en minúsculas, sin datos personales (FR-030).
- La descarga refleja el estado actual de personalización y respeta las reglas de contraste.
- Se confirma el éxito con un mensaje accesible; si falla, se explica y se ofrece reintentar sin perder el QR.
- Ningún anuncio ni elemento visual puede parecerse a un botón de descarga.

### 3.7. Acceso, persistencia y ausencia de cuenta

No se requiere cuenta, login, suscripción, dashboard, historial ni almacenamiento en la nube.

**Implicaciones asumidas:**

- El contenido del QR vive en memoria durante la sesión del navegador; **no** se persiste en `localStorage` ni `sessionStorage` (evita dejar contraseñas WiFi o datos personales en equipos compartidos).
- Recargar o cerrar la página descarta el trabajo; la interfaz lo advierte solo si hay datos introducidos y el usuario intenta salir.
- No hay base de datos de usuarios ni API de generación; el servidor solo entrega páginas y recursos estáticos.
- No se envían payloads a servidores propios, analítica ni logs.
- La ausencia de cuenta reduce fricción y superficie de riesgo, pero impide sincronización, historial y recuperación entre dispositivos; se acepta como límite consciente del MVP.

### 3.8. Requisitos funcionales

Cada requisito es verificable. Los detalles de payload de cada tipo se definen en 3.3; aquí se describen el comportamiento del sistema y sus criterios de aceptación.

#### 3.8.1. Generación y validación

| ID     | Nombre                 | Descripción y comportamiento esperado                                                                                                                                   | Prioridad | Precondiciones             | Criterios de aceptación                                                                                                                                                                                                                                                                                     | US                    |
| ------ | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| FR-001 | Selector de tipo       | Siete tipos seleccionables, uno activo; al cambiar, se muestra su formulario y se conservan los datos ya escritos de los demás tipos durante la sesión.                 | Must      | Página cargada             | El tipo activo se identifica por texto e icono (no solo color); solo se muestran los campos del tipo activo; operable con teclado.                                                                                                                                                                          | US-001–US-007, US-012 |
| FR-002 | Formulario contextual  | Cada tipo muestra solo sus campos, con etiqueta visible, marca textual de obligatorio/opcional, ayuda cuando aporta y teclado adecuado (`url`, `email`, `tel`, `text`). | Must      | Tipo seleccionado          | El 100 % de los campos tiene etiqueta programática; los obligatorios están señalados con texto; en móvil se abre el teclado correspondiente.                                                                                                                                                                | US-001–US-007         |
| FR-003 | Validación de campos   | Valida al salir del campo y al solicitar generación; muestra el error junto al campo, lo asocia con `aria-describedby` y mueve el foco al primer campo inválido.        | Must      | Datos introducidos         | No se genera QR con datos inválidos; el mensaje indica qué corregir; los datos válidos se conservan tras el error.                                                                                                                                                                                          | US-001–US-007, US-011 |
| FR-004 | Payload URL            | Aplica la normalización aprobada de 3.3.1 y rechaza esquemas no admitidos.                                                                                              | Must      | Tipo URL seleccionado      | Los cuatro ejemplos de 3.3.1 producen el payload indicado; `javascript:`, `data:`, `file:` y `ftp:` producen error de validación y no generan QR; la ruta, los parámetros y el fragmento no se alteran.                                                                                                     | US-001                |
| FR-005 | Payload WiFi           | Construye el payload WiFi con escape correcto y el mapeo de seguridad aprobado.                                                                                         | Must      | Tipo WiFi seleccionado     | SSID de 1–32 bytes; `WPA`/`WPA2`/`WPA3` se emiten como `T:WPA`, `WEP` como `T:WEP` y la red abierta como `T:nopass` sin `P:`; contraseña de 8–63 en WPA y no vacía en WEP; lectores de prueba conectan con los caracteres especiales intactos; la contraseña no figura en logs ni en el nombre del archivo. | US-002                |
| FR-006 | Payload WhatsApp       | Construye `https://wa.me/<dígitos>` con mensaje opcional codificado.                                                                                                    | Must      | Tipo WhatsApp seleccionado | Número de 7–15 dígitos sin `+` ni separadores; mensaje ≤ 500 caracteres; el enlace abre la conversación con el texto correcto.                                                                                                                                                                              | US-003                |
| FR-007 | Payload teléfono       | Construye `tel:` con el número normalizado.                                                                                                                             | Must      | Tipo teléfono seleccionado | Se eliminan espacios y guiones; 7–15 dígitos; el lector ofrece llamar al número correcto.                                                                                                                                                                                                                   | US-004                |
| FR-008 | Payload texto          | Codifica el texto en UTF-8 sin transformarlo.                                                                                                                           | Must      | Tipo texto seleccionado    | No vacío ni solo espacios; máximo 1000 caracteres con contador; acentos y saltos de línea se conservan al escanear.                                                                                                                                                                                         | US-005                |
| FR-009 | Payload email          | Construye `mailto:` con destinatario, asunto y cuerpo codificados.                                                                                                      | Must      | Tipo email seleccionado    | Email ≤ 254 caracteres, asunto ≤ 100, cuerpo ≤ 500; el cliente de correo abre los campos correctos.                                                                                                                                                                                                         | US-006                |
| FR-010 | Payload vCard          | Serializa una vCard 3.0 con los campos informados y escape RFC 2426.                                                                                                    | Must      | Tipo vCard seleccionado    | Incluye `N` y `FN` y `VERSION:3.0`; los campos vacíos se omiten; email, teléfono y URL se validan si se informan; UTF-8 y escape de `\`, `;`, `,` y saltos de línea; el contacto se guarda sin alteraciones en Android e iOS.                                                                               | US-007                |
| FR-011 | Generación del QR      | Codifica el payload en el navegador, sin enviarlo a un servidor; corrección de errores M por defecto y H con logotipo.                                                  | Must      | Datos válidos              | El QR decodifica exactamente el payload; no hay solicitudes de red con el contenido; la generación responde en ≤ 500 ms p95 en el dispositivo de referencia.                                                                                                                                                | US-001–US-007         |
| FR-012 | Regeneración al editar | Actualiza la vista previa tras cada cambio válido con un retardo máximo de 200 ms.                                                                                      | Must      | QR generado                | La vista previa refleja el último estado válido; si los datos pasan a ser inválidos, el QR se marca como «desactualizado», no como vigente.                                                                                                                                                                 | US-008, US-011        |

#### 3.8.2. Personalización y vista previa

| ID     | Nombre                             | Descripción y comportamiento esperado                                                            | Prioridad | Precondiciones                           | Criterios de aceptación                                                                                                                                             | US             |
| ------ | ---------------------------------- | ------------------------------------------------------------------------------------------------ | --------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| FR-013 | Color de primer plano              | Selector de color y entrada hexadecimal validada para los módulos.                               | Must      | QR generado                              | Vista previa y las tres exportaciones usan el color elegido; un valor inválido no se aplica y muestra error.                                                        | US-008         |
| FR-014 | Color de fondo                     | Selector de color y entrada hexadecimal validada para el fondo.                                  | Must      | QR generado                              | Vista previa y las tres exportaciones usan el color elegido; un valor inválido no se aplica y muestra error.                                                        | US-008         |
| FR-015 | Presets de color                   | Aplica 6 combinaciones predefinidas con contraste verificado.                                    | Should    | QR generado                              | Elegir un preset actualiza primer plano y fondo a la vez; los presets por defecto superan la matriz de escaneo.                                                     | US-008         |
| FR-016 | Control de legibilidad             | Calcula contraste y bloquea combinaciones ilegibles según 3.4.                                   | Must      | Colores modificados                      | Aviso textual por debajo de 4,5:1; descarga bloqueada por debajo de 3:1 o con primer plano más claro que el fondo; el aviso no depende solo del color.              | US-008, US-010 |
| FR-017 | Patrones de módulos                | Ofrece 4 patrones y los representa igual en todos los formatos.                                  | Should    | QR generado                              | Cada patrón se ve igual en vista previa, PNG, SVG y PDF; solo se habilitan patrones aprobados en pruebas de escaneo.                                                | US-008         |
| FR-018 | Estilos de esquina                 | Ofrece 3 estilos para los marcadores de posición.                                                | Should    | QR generado                              | El estilo se aplica a los tres marcadores y se conserva en todos los formatos sin degradar la lectura.                                                              | US-008         |
| FR-019 | Carga de logotipo                  | Acepta PNG, JPEG o WebP dentro de límites, lo centra y activa ECC H.                             | Should    | QR generado                              | Se rechazan SVG, GIF, archivos > 1 MB, > 1024 × 1024 px o con tipo real no admitido; el logotipo ocupa ≤ 20 % del área; la imagen se recodifica antes de dibujarla. | US-009         |
| FR-020 | Sustituir o eliminar logotipo      | Permite reemplazar la imagen o quitarla.                                                         | Should    | Logotipo cargado                         | Al quitarlo, vista previa y exportaciones vuelven al QR sin logotipo y a ECC M; al reemplazarlo se revalidan los límites.                                           | US-009         |
| FR-021 | Tamaño de salida                   | Presets de tamaño por formato según 3.4.                                                         | Must      | QR generado                              | El archivo descargado corresponde al tamaño elegido; el SVG mantiene proporción y nitidez.                                                                          | US-010         |
| FR-022 | Margen                             | Zona de silencio ajustable de 4 a 10 módulos.                                                    | Must      | QR generado                              | Nunca se permite menos de 4 módulos; el margen se respeta en vista previa, PNG, SVG y PDF.                                                                          | US-008         |
| FR-023 | Restablecer estilo                 | Devuelve el estilo a los valores iniciales sin tocar el contenido.                               | Could     | QR personalizado                         | El QR conserva el contenido y recupera colores, patrón, esquinas, margen y tamaño por defecto.                                                                      | US-008         |
| FR-024 | Vista previa en vivo               | Representa el QR exportable con todas sus propiedades.                                           | Must      | Datos válidos                            | La actualización ocurre en ≤ 200 ms; no se muestra un QR ficticio en estado vacío; la vista previa coincide con la exportación.                                     | US-008, US-010 |
| FR-025 | Estado vacío e incompleto          | Invita a elegir tipo y completar datos, indicando lo que falta.                                  | Must      | Página cargada o datos incompletos       | No existe un QR de ejemplo confundible con un resultado; los datos ya escritos se conservan.                                                                        | US-011, US-012 |
| FR-026 | Estado inválido, generando y error | Comunica cada estado con texto y región `aria-live`; no bloquea la interfaz más de lo necesario. | Must      | Validación fallida o fallo de generación | El usuario puede corregir o reintentar sin perder la configuración; el mensaje describe la causa en lenguaje no técnico.                                            | US-011         |

#### 3.8.3. Descargas

| ID     | Nombre                           | Descripción y comportamiento esperado                                       | Prioridad | Precondiciones                   | Criterios de aceptación                                                                                                                                                                                                       | US     |
| ------ | -------------------------------- | --------------------------------------------------------------------------- | --------- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| FR-027 | Descarga PNG                     | Exporta PNG-24 con fondo y margen en el tamaño elegido.                     | Must      | QR vigente y contraste permitido | El archivo abre correctamente, decodifica el payload y no presenta recortes.                                                                                                                                                  | US-010 |
| FR-028 | Descarga SVG                     | Exporta un SVG autónomo con `viewBox` y logotipo embebido como `data:` URI. | Must      | QR vigente y contraste permitido | El SVG no referencia recursos externos, abre en navegadores y editores, y coincide con la vista previa.                                                                                                                       | US-010 |
| FR-029 | Descarga PDF                     | Exporta un PDF vectorial de una página A4 con el QR centrado.               | Must      | QR vigente y contraste permitido | El PDF abre en visores habituales; el símbolo mide 20, 40, 60, 100 o 150 mm de ancho total con zona de silencio incluida, es cuadrado y está centrado; impreso a escala 100 % no sufre recortes ni redimensionado automático. | US-010 |
| FR-030 | Nombres de archivo               | Genera `generarunqr-<tipo>-<aaaammdd-hhmm>.<ext>` en minúsculas.            | Must      | Descarga iniciada                | El nombre no contiene datos del usuario; la extensión coincide con el formato real.                                                                                                                                           | US-010 |
| FR-031 | Confirmación y error de descarga | Muestra confirmación accesible o error con opción de reintentar.            | Must      | Descarga completada o fallida    | El mensaje se anuncia a tecnologías de asistencia; un fallo no borra el QR ni la configuración.                                                                                                                               | US-010 |
| FR-032 | Paridad vista previa/exportación | La exportación usa la misma fuente de render que la vista previa.           | Must      | Descarga                         | Una prueba de paridad compara geometría, colores y margen en los tres formatos y no admite diferencias visibles.                                                                                                              | US-010 |

#### 3.8.4. Responsive, publicidad, privacidad, SEO y medición

| ID     | Nombre                    | Descripción y comportamiento esperado                                                              | Prioridad | Precondiciones      | Criterios de aceptación                                                                                                                                          | US     |
| ------ | ------------------------- | -------------------------------------------------------------------------------------------------- | --------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| FR-033 | Comportamiento responsive | Desktop ≥ 1280 px, tablet 768–1279 px y móvil < 768 px con el mismo flujo.                         | Must      | Flujo funcional     | Sin desplazamiento horizontal; controles con área táctil ≥ 44 × 44 px CSS; en móvil, barra de descarga fija accesible.                                           | US-012 |
| FR-034 | Espacios publicitarios    | Reserva slots diferenciados y etiquetados, fuera de la tarjeta del generador y de la vista previa. | Must      | Diseño de página    | Los anuncios se identifican como «Publicidad», no imitan controles y no interrumpen generación o descarga; el espacio está reservado antes de cargar el anuncio. | —      |
| FR-035 | Privacidad de datos       | No transmite el payload a red, analítica o logs; no lo persiste en el navegador.                   | Must      | Flujo completo      | Las inspecciones de red y almacenamiento no muestran contenido del QR; los eventos solo llevan categorías permitidas.                                            | —      |
| FR-036 | SEO técnico               | Metadatos, canonical, sitemap, robots y datos estructurados válidos.                               | Must      | Página publicada    | Title, description, H1 único, canonical y sitemap se validan antes del lanzamiento; la página es indexable.                                                      | —      |
| FR-037 | Analítica de producto     | Registra los seis eventos definidos, una vez por acción, sin payload.                              | Should    | Herramienta elegida | Cada evento se dispara una sola vez por acción válida; ningún parámetro contiene texto, URL, credenciales ni datos de contacto.                                  | —      |

### 3.9. Historias de usuario

Formato: «Como [usuario], quiero [acción] para [beneficio]». Los criterios usan Dado / Cuando / Entonces.

| ID     | Historia                                                                                      | Prioridad |
| ------ | --------------------------------------------------------------------------------------------- | --------- |
| US-001 | Como usuario, quiero generar un QR de URL para compartir una página web.                      | Must      |
| US-002 | Como usuario, quiero generar un QR WiFi para facilitar el acceso a una red.                   | Must      |
| US-003 | Como usuario, quiero generar un QR de WhatsApp para iniciar una conversación.                 | Must      |
| US-004 | Como usuario, quiero generar un QR telefónico para facilitar una llamada.                     | Must      |
| US-005 | Como usuario, quiero generar un QR de texto para compartir información escrita.               | Must      |
| US-006 | Como usuario, quiero generar un QR de email para facilitar el envío de un correo.             | Must      |
| US-007 | Como usuario, quiero generar un QR vCard para compartir mis datos de contacto.                | Must      |
| US-008 | Como usuario, quiero personalizar colores y estilos para adaptar el QR a mi identidad visual. | Must      |
| US-009 | Como usuario, quiero cargar un logotipo para identificar el QR con mi marca.                  | Should    |
| US-010 | Como usuario, quiero descargar el QR en PNG, SVG o PDF para usarlo en distintos soportes.     | Must      |
| US-011 | Como usuario, quiero recuperarme de un error de validación sin perder lo que escribí.         | Must      |
| US-012 | Como usuario, quiero usar el generador desde el móvil sin zoom ni desplazamiento horizontal.  | Must      |

**US-001 — QR de URL**

- Dado que seleccioné URL, cuando introduzco una URL válida y genero, entonces veo un QR que codifica esa dirección normalizada.
- Dado que el campo está vacío o la URL es inválida, cuando intento generar, entonces veo el error junto al campo y ningún QR presentado como válido.
- Dado que introduzco `ejemplo.com`, cuando genero, entonces el contenido es `https://ejemplo.com`.

**US-002 — QR WiFi**

- Dado que seleccioné WiFi, cuando completo SSID y los datos requeridos por la seguridad, entonces se genera un QR con el payload WiFi definido.
- Dado que falta una contraseña requerida, cuando intento generar, entonces se indica el campo exacto que debo corregir.
- Dado un SSID o contraseña con `;`, `,` o `"`, cuando genero, entonces el lector conserva el valor original.

**US-003 — QR WhatsApp**

- Dado un número válido, cuando genero, entonces el QR contiene `https://wa.me/<dígitos>`.
- Dado un mensaje opcional, cuando genero, entonces el texto se codifica y aparece al abrir la conversación.
- Dado un número con espacios o guiones, cuando genero, entonces se normaliza sin separadores.

**US-004 — QR telefónico**

- Dado un número válido, cuando genero, entonces el payload usa `tel:`.
- Dado un número inválido, cuando intento generar, entonces recibo un error asociado al campo.

**US-005 — QR de texto**

- Dado un texto no vacío, cuando genero, entonces el contenido se conserva al escanear.
- Dado un texto que supera 1000 caracteres, cuando intento generar, entonces se informa el límite, se muestra el contador y el texto permanece editable.

**US-006 — QR de email**

- Dado un email válido, cuando genero, entonces se crea un `mailto:` con los parámetros informados codificados.
- Dado un asunto y un cuerpo válidos, cuando escaneo, entonces el cliente de correo los muestra correctamente.

**US-007 — QR vCard**

- Dado el nombre requerido, cuando genero, entonces se crea una vCard 3.0 con los campos informados.
- Dado un campo opcional inválido, cuando intento generar, entonces se indica el campo y no se produce un contacto incorrecto.

**US-008 — Personalización**

- Dado un QR generado, cuando cambio un atributo visual, entonces la vista previa se actualiza y el contenido codificado no cambia.
- Dado un contraste insuficiente, cuando ajusto colores, entonces veo una advertencia textual y, si el contraste es crítico, la descarga queda bloqueada.
- Dado un cambio de patrón o esquina, cuando descargo en cualquier formato, entonces el estilo se mantiene.

**US-009 — Logotipo**

- Dado un archivo PNG/JPEG/WebP dentro de límites, cuando lo cargo, entonces aparece centrado y la corrección de errores pasa a H.
- Dado un SVG, un GIF o un archivo sobredimensionado, cuando lo selecciono, entonces se rechaza con el motivo y el QR no cambia.
- Dado un logotipo cargado, cuando lo elimino, entonces el QR vuelve al estado sin logotipo.

**US-010 — Descarga**

- Dado un QR válido, cuando elijo PNG, SVG o PDF, entonces se descarga un archivo válido que representa la configuración actual.
- Dado que la exportación falla, entonces se informa el error y puedo reintentar sin perder la configuración.
- Dado cualquier formato, cuando reviso el archivo, entonces el nombre y la extensión son correctos y no contienen datos personales.

**US-011 — Recuperación de errores**

- Dado un formulario con un campo inválido, cuando intento generar, entonces el foco se mueve al primer campo inválido y el resto de los datos se conserva.
- Dado un QR previamente válido, cuando edito y dejo datos inválidos, entonces el QR se marca como desactualizado y no se descarga como si fuera vigente.

**US-012 — Uso en móvil**

- Dado un navegador móvil, cuando recorro el flujo, entonces puedo completar todos los campos, ver la vista previa y descargar sin zoom obligatorio ni desplazamiento horizontal.
- Dado que la vista previa y el botón de descarga no caben en el mismo viewport, entonces la descarga sigue accesible mediante la barra fija.

### 3.10. Flujos de usuario

#### Flujo principal (visita → descarga)

```mermaid
flowchart TD
  A["Llegada a la página"] --> B["Elegir tipo de QR"]
  B --> C["Completar formulario"]
  C --> D{"¿Datos válidos?"}
  D -- "No" --> E["Error junto al campo"]
  E --> C
  D -- "Sí" --> F["Generar QR en el navegador"]
  F --> G["Vista previa"]
  G --> H{"¿Personalizar?"}
  H -- "Sí" --> I["Ajustar color, patrón, esquinas, logotipo, margen"]
  I --> J{"¿Legibilidad aceptable?"}
  J -- "No" --> K["Advertencia o bloqueo de descarga"]
  K --> I
  J -- "Sí" --> G
  H -- "No" --> L["Elegir formato"]
  L --> M["Descargar PNG / SVG / PDF"]
  M --> N["Confirmación accesible"]
```

#### Flujo de carga de logotipo

```mermaid
flowchart TD
  A["QR generado"] --> B["Seleccionar archivo"]
  B --> C{"¿Tipo real, tamaño y dimensiones admitidos?"}
  C -- "No" --> D["Error con motivo"]
  D --> B
  C -- "Sí" --> E["Recodificar imagen y centrarla"]
  E --> F["Activar corrección de errores H"]
  F --> G["Vista previa actualizada"]
  G --> H["Probar con lector antes de descargar"]
```

#### Flujo de recuperación de error

```mermaid
flowchart TD
  A["Intento de generación"] --> B["Validación"]
  B --> C{"¿Campos correctos?"}
  C -- "No" --> D["Mensaje específico y foco en el primer error"]
  D --> E["Usuario corrige"]
  E --> B
  C -- "Sí" --> F["Generar y mostrar QR"]
```

#### Flujo móvil

1. El usuario abre el generador en un navegador móvil y ve el selector de tipo sin desplazamiento horizontal.
2. Completa los campos con el teclado adecuado (email, teléfono, URL, texto).
3. La vista previa aparece bajo el formulario; la personalización se agrupa en un panel colapsable.
4. La barra fija inferior expone la descarga; el formato se elige en una hoja accesible.
5. La confirmación se anuncia por `aria-live` y el archivo se descarga con el mecanismo del navegador.

### 3.11. Comportamiento responsive

| Breakpoint | Referencia                      | Requisitos específicos                                                                                                                                                          |
| ---------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Móvil      | < 768 px (referencia 390 px)    | Una columna; selector de tipo en cuadrícula 2 × 4 o lista; vista previa bajo el formulario; personalización en panel colapsable; barra fija de descarga; sin scroll horizontal. |
| Tablet     | 768–1279 px (referencia 768 px) | Dos columnas cuando el ancho lo permita (formulario + vista previa); el panel de personalización no tapa el QR.                                                                 |
| Escritorio | ≥ 1280 px (referencia 1440 px)  | Formulario, vista previa y personalización visibles sin desplazamientos innecesarios; la vista previa permanece visible al editar.                                              |

Reglas transversales: orden de lectura coherente, foco visible, controles ≥ 44 × 44 px CSS en táctil, sin contenido que dependa de `hover`, y sin pérdida de funcionalidad al rotar el dispositivo.

### 3.12. Publicidad y experiencia de usuario

Requisitos que condicionan el diseño (el modelo de negocio se detalla en 5.6):

1. Los anuncios se etiquetan de forma visible como «Publicidad».
2. No se colocan dentro de la tarjeta del generador, sobre la vista previa ni entre un control y su resultado.
3. No imitan botones, pestañas, campos ni descargas; su tipografía y color no replican los controles primarios.
4. El espacio se reserva con altura mínima antes de cargar el anuncio para evitar CLS.
5. En móvil, los anuncios no desplazan el botón de descarga ni el campo activo fuera de la vista.
6. Máximo dos espacios publicitarios por página en el MVP.
7. Si el anuncio no carga o el usuario usa bloqueador, la página conserva su layout y funcionalidad.
8. Los scripts publicitarios cargan de forma diferida y no bloquean la interacción con el generador.

### 3.13. No-objetivos (Non-Goals)

- No habrá cuentas, login, perfiles ni dashboard.
- No se almacenarán ni sincronizarán QR en la nube.
- No se ofrecerán QR dinámicos, redirección editable ni seguimiento de escaneos.
- No habrá generación masiva, API pública, colaboración ni marca blanca.
- No se implementará internacionalización; la interfaz estará en español.
- No se construirá una estrategia editorial amplia ni páginas programáticas.
- No se integrará pago, suscripción ni facturación.
- No se promete compatibilidad con navegadores o dispositivos fuera de la matriz de 5.2.

---

## 4. Requisitos de sistema de IA

**No aplica en la Fase 1.**

GenerarUnQR no usa modelos de lenguaje, visión, embeddings, agentes ni inferencia de ningún tipo. La generación del QR es una transformación determinista de datos a un símbolo según ISO/IEC 18004. No hay prompts, conjuntos de evaluación ni riesgo de alucinación.

**Por qué se documenta igualmente:** la skill `prd` exige esta sección cuando el producto incorpora IA. Se incluye el descarte explícito para evitar que un agente de desarrollo interprete que falta contenido o que deba añadir funciones inteligentes no solicitadas.

**Futuro (no comprometido):** asistentes para redactar el contenido del QR o sugerencias automáticas de estilo. Cualquier incorporación requeriría una nueva versión del PRD, evaluación de coste, privacidad y calidad.

---

## 5. Especificaciones técnicas

> Esta sección define **requisitos y restricciones**, no la arquitectura de código ni la estructura de carpetas. Esas decisiones pertenecen a la documentación técnica y a los ADR del proyecto.

### 5.1. Arquitectura y flujo de datos

**Restricción confirmada:** la generación y la exportación ocurren **íntegramente en el cliente**. Ningún payload del QR se envía a un servidor propio.

- **Plataforma:** aplicación web construida sobre el proyecto Next.js 16.5.1 ya existente en `generarunqr-web/`, con React 19 y TypeScript estricto. La librería concreta de codificación QR, la de PDF y la de exportación SVG están **por decidir** (VD-01).
- **Servidor:** solo entrega de páginas, recursos estáticos y metadatos SEO. Sin base de datos, sin API de generación, sin almacenamiento de contenido.
- **Cliente:** interfaz, validación, normalización de payload, codificación, renderizado del tema, vista previa y exportadores.
- **Separación de etapas (aprobada):** generación del payload → codificación QR → exportación; los datos se validan antes de generar y ninguna etapa produce payloads inválidos o incompletos.
- **Estado:** vive en memoria durante la sesión; se descarta al recargar (3.7).
- **Red:** no se realiza ninguna solicitud con el contenido del QR; las únicas llamadas externas son recursos del sitio, publicidad y analítica (sin payloads).

```mermaid
flowchart LR
  U["Usuario"] --> UI["Interfaz del generador"]
  UI --> V["Validación y normalización"]
  V --> P["Payload"]
  P --> E["Codificador QR en el navegador"]
  E --> R["Renderizador de estilo"]
  R --> PV["Vista previa"]
  R --> X["Exportadores PNG / SVG / PDF"]
  X --> D["Descarga local"]
  S["Hosting estático"] -. "entrega de página y recursos" .-> UI
  UI -. "sin envío de contenido" .-> S
```

**Decisión de diseño derivada:** al no existir backend, la disponibilidad depende del hosting estático y del rendimiento del dispositivo del usuario. Los límites de contenido (3.3) existen para mantener la generación por debajo de los objetivos de 5.2.

### 5.2. Requisitos no funcionales

Todos los objetivos son **metas propuestas** que deben medirse en un entorno representativo y ajustarse con datos.

| ID      | Categoría            | Requisito                                                                                                        | Objetivo (meta propuesta)             | Verificación                                       |
| ------- | -------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------- | -------------------------------------------------- |
| NFR-001 | Rendimiento          | Largest Contentful Paint (p75, móvil y escritorio)                                                               | ≤ 2,5 s                               | Lighthouse + datos de campo cuando existan         |
| NFR-002 | Rendimiento          | Interaction to Next Paint (p75)                                                                                  | ≤ 200 ms                              | Medición de campo y pruebas de interacción         |
| NFR-003 | Rendimiento          | Cumulative Layout Shift (p75, incluido con anuncios)                                                             | ≤ 0,1                                 | Lighthouse y monitorización de CLS                 |
| NFR-004 | Rendimiento          | Generación de QR en dispositivo de referencia (móvil de gama media de 2022 o posterior)                          | ≤ 500 ms p95                          | Pruebas repetidas en dispositivos acordados        |
| NFR-005 | Rendimiento          | Actualización de la vista previa por cambio de estilo                                                            | ≤ 200 ms p95                          | Medición de interacción                            |
| NFR-006 | Rendimiento          | Presupuesto de JavaScript inicial                                                                                | ≤ 250 kB comprimido                   | Auditoría de red                                   |
| NFR-007 | Compatibilidad       | Últimas 2 versiones estables de Chrome, Firefox, Safari y Edge; iOS Safari ≥ 16; Chrome Android (últimas 2)      | Sin regresiones en el flujo principal | Matriz de navegadores (7.4)                        |
| NFR-008 | Accesibilidad        | WCAG 2.2 AA: teclado, foco visible, etiquetas, errores anunciados, contraste ≥ 4,5:1 en texto                    | Flujo completo sin excepciones        | Auditoría manual + axe                             |
| NFR-009 | Seguridad            | Validación real de archivos, sin ejecución de contenido del usuario, sin SVG subido                              | 0 hallazgos críticos                  | Revisión de seguridad y pruebas de carga maliciosa |
| NFR-010 | Privacidad           | Sin transmisión del contenido del QR; política publicada; consentimiento cuando aplique                          | 0 payloads en red/analítica/logs      | Inspección de red y revisión de eventos            |
| NFR-011 | Fiabilidad           | Payloads correctos en los 7 tipos; exportaciones abren; paridad vista previa/archivo                             | 100 % de la matriz funcional          | QA funcional (7.1)                                 |
| NFR-012 | Disponibilidad       | Disponibilidad mensual del hosting estático                                                                      | ≥ 99,5 %                              | Monitorización externa                             |
| NFR-013 | Internacionalización | Interfaz en español; contenido UTF-8 (acentos, emojis; alfabetos no latinos admitidos con limitación del lector) | Sin corrupción de caracteres          | Pruebas con cadenas multilingües                   |
| NFR-014 | Publicidad           | Slots con altura reservada; scripts no bloqueantes; degradación sin bloqueador                                   | CLS ≤ 0,1; sin bloqueo de interacción | QA de rendimiento y pruebas con bloqueador         |

### 5.3. Seguridad y privacidad

- **Archivos de logotipo:** validar el tipo real por firma de bytes, no por extensión; aceptar solo PNG, JPEG y WebP; límite de 1 MB y 1024 × 1024 px; recodificar en canvas antes de dibujar. **Rechazar SVG** (riesgo de scripts embebidos) y GIF (animación y pesos inconsistentes).
- **Contenido del usuario:** tratarlo siempre como texto; nunca interpretarlo como HTML, CSS ni código. En vCard y payloads, aplicar escape según especificación.
- **Red:** ninguna solicitud con el payload; sin telemetría del contenido; sin parámetros de URL que expongan datos.
- **Almacenamiento:** prohibido persistir payloads en `localStorage`, `sessionStorage`, cookies o IndexedDB. El estado vive solo en memoria.
- **Logs:** no registrar contenido de QR, contraseñas WiFi, teléfonos, emails ni tarjetas vCard.
- **Terceros:** inventariar scripts de publicidad y analítica; documentar cookies; cargar de forma diferida; aplicar CSP compatible con los proveedores aprobados y sin `unsafe-eval` innecesario.
- **Consentimiento:** si se sirve publicidad personalizada en jurisdicciones que lo exigen (por confirmar en VD-08), no cargar scripts de personalización antes del consentimiento.
- **Privacidad del QR:** la interfaz advierte que un QR es legible por cualquiera que lo fotografíe; en WiFi se muestra el aviso obligatorio de 3.3.2.
- **Política de privacidad:** publicada antes del lanzamiento y coherente con el comportamiento real.

### 5.4. SEO

**Intención de búsqueda principal:** transaccional («crear/generar un código QR gratis, online, sin registro»).

| Elemento             | Requisito                                                                                                                                                                          |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Keyword principal    | «generador de códigos QR gratis» (hipótesis de targeting; validar volumen y dificultad).                                                                                           |
| Keywords secundarias | «crear código QR online», «generar QR para WiFi», «crear QR de WhatsApp», «código QR personalizado», «generar QR para contacto».                                                   |
| URL                  | Página principal en `/`, estable, en minúsculas y sin parámetros. Sin páginas por tipo en el MVP (evita contenido duplicado y delgado).                                            |
| Title                | «GenerarUnQR — Generador de códigos QR gratis» (≤ 60 caracteres).                                                                                                                  |
| Meta description     | «Crea códigos QR personalizados gratis y sin registro. Elige URL, WiFi, WhatsApp, teléfono, texto, email o vCard y descarga en PNG, SVG o PDF.» (≤ 155 caracteres).                |
| H1                   | «Generador de códigos QR gratis», único en la página.                                                                                                                              |
| Jerarquía            | H2 para tipos, personalización, cómo funciona, formatos y FAQ; H3 solo dentro de esas secciones.                                                                                   |
| Contenido            | Explicación útil de los siete tipos, del proceso y de las diferencias entre QR estático y dinámico; sin relleno ni repetición de keywords.                                         |
| Enlaces internos     | Anclas a las secciones de tipos y a la FAQ; sin enlaces rotos ni cadenas de redirecciones.                                                                                         |
| FAQ                  | Visible, con 6 preguntas reales (gratuidad, registro, caducidad, logotipo, formatos, estático vs. dinámico).                                                                       |
| Datos estructurados  | `WebApplication` (nombre, URL, categoría, oferta gratuita) y `FAQPage` solo si la FAQ es visible y coincide con el contenido. Validar con el validador de resultados enriquecidos. |
| Indexabilidad        | Página principal indexable, renderizada en servidor/estático, sin `noindex`.                                                                                                       |
| Canonical            | Autorreferente y absoluto.                                                                                                                                                         |
| Sitemap              | XML con la página principal; enviado a los buscadores.                                                                                                                             |
| Robots               | Permitir el rastreo de la página y de los recursos necesarios; bloquear solo lo que no aporte (p. ej., parámetros internos).                                                       |
| Core Web Vitals      | Alineado con NFR-001 a NFR-003.                                                                                                                                                    |

**Crítico para el lanzamiento:** indexabilidad, title, description, H1, canonical, sitemap, robots, contenido principal rastreable, datos estructurados válidos y Core Web Vitals dentro de objetivo.

**Posterior al MVP:** páginas específicas por tipo, investigación de keywords, contenidos editoriales y enlaces externos. No crear páginas programáticas sin valor diferencial.

### 5.5. Analítica y eventos

Herramienta por decidir (VD-07); se prefiere una solución sin cookies o con consentimiento mínimo. Ningún evento incluye contenido del QR.

| Evento                     | Disparador                                                               | Parámetros permitidos                  | Propósito                         | Privacidad                          |
| -------------------------- | ------------------------------------------------------------------------ | -------------------------------------- | --------------------------------- | ----------------------------------- |
| `qr_type_selected`         | El usuario selecciona un tipo                                            | `qr_type`, `device_category`           | Medir demanda por tipo            | Sin datos del formulario            |
| `qr_generated`             | Se genera un QR válido                                                   | `qr_type`, `device_category`           | Medir éxito del flujo             | Sin payload                         |
| `qr_customized`            | Se aplica un cambio visual válido (agrupado por sesión y tipo de cambio) | `customization_type`, `qr_type`        | Medir adopción de personalización | Sin valores de color ni archivos    |
| `logo_uploaded`            | Se incorpora un logotipo válido                                          | `file_type`, `qr_type`                 | Medir uso de logotipo             | Sin nombre ni contenido del archivo |
| `download_format_selected` | Se elige un formato                                                      | `format`, `qr_type`                    | Entender preferencias             | —                                   |
| `qr_downloaded`            | La exportación se completa                                               | `format`, `qr_type`, `device_category` | Medir conversión a descarga       | Sin payload ni nombre de archivo    |

**Reglas:** una emisión por acción válida; sin eventos en errores de validación (solo se miden en `qr_generated` los éxitos); sin identificadores personales; sin `user_id`; retención y acceso definidos antes del lanzamiento.

**KPIs operativos:** tasa de finalización (KPI 1), generación válida al primer intento (KPI 2), distribución de tipos, adopción de personalización, uso de logotipo, distribución de formatos, uso por dispositivo, tráfico orgánico, páginas de entrada orgánicas, tasa de retorno e impresiones publicitarias cuando la medición sea compatible con la privacidad. **No se fijan líneas base hasta tener datos reales.**

### 5.6. Modelo de negocio y publicidad

- **Modelo:** acceso gratuito financiado con publicidad; posible integración con Google AdSense, sujeta a elegibilidad, aprobación y políticas vigentes.
- **Sin proyecciones:** no se incluyen ingresos, CPM, RPM ni estimaciones financieras porque no hay datos validados.
- **Slots del MVP:** máximo dos por página, con tamaños reservados (por ejemplo, 728 × 90 en escritorio y 320 × 100 en móvil para el slot de banda, y 300 × 250 para el slot lateral o posterior a la descarga). La ubicación exacta se valida en diseño, respetando 3.12.
- **Requisitos técnicos:** altura mínima reservada, carga diferida, scripts aislados del hilo crítico, etiqueta «Publicidad» y degradación limpia con bloqueadores.
- **Restricciones explícitas:** ningún anuncio puede imitar controles, cubrir la vista previa, interrumpir la generación/descarga, generar descargas falsas ni situarse entre una acción y su confirmación.
- **Consentimiento:** gestionar según jurisdicción y red elegida; sin scripts de personalización antes del consentimiento cuando sea exigible.
- **Dependencia:** la funcionalidad no depende de la aprobación publicitaria; si la red rechaza la cuenta, el producto sigue operativo sin anuncios.

---

## 6. Riesgos y roadmap

### 6.1. Riesgos

Escala cualitativa: probabilidad e impacto **Bajo / Medio / Alto**. La prioridad es una valoración inicial revisable.

| ID   | Riesgo                                   | Descripción                                                                | Probabilidad | Impacto | Mitigación                                                                                                 | Prioridad |
| ---- | ---------------------------------------- | -------------------------------------------------------------------------- | ------------ | ------- | ---------------------------------------------------------------------------------------------------------- | --------- |
| R-01 | Incompatibilidad de payload              | Un lector no interpreta WiFi, vCard o WhatsApp como se espera.             | Media        | Alto    | Adoptar formatos documentados (3.3), probar con 5 lectores y 3 dispositivos y corregir antes de habilitar. | Alta      |
| R-02 | Logotipo ilegible                        | El logotipo tapa demasiados módulos y el QR deja de leerse.                | Media        | Alto    | Límite del 20 % del área, ECC H, validación física y advertencia en la interfaz.                           | Alta      |
| R-03 | Bajo contraste                           | Colores personalizados impiden la lectura.                                 | Alta         | Alto    | Cálculo de contraste, presets seguros, aviso y bloqueo por debajo de 3:1.                                  | Alta      |
| R-04 | Codificación incorrecta                  | Acentos, emojis o caracteres especiales se corrompen.                      | Media        | Alto    | UTF-8, escape por especificación y pruebas con alfabetos no latinos.                                       | Alta      |
| R-05 | Exportación PDF defectuosa               | Recortes, rasterizado o tamaño inconsistente.                              | Media        | Medio   | PDF vectorial, prueba de impresión y paridad con la vista previa (FR-032).                                 | Media     |
| R-06 | Diferencias entre navegadores            | Descargas o canvas se comportan distinto, especialmente en Safari/iOS.     | Media        | Medio   | Matriz NFR-007 y detección de degradación con mensaje claro.                                               | Media     |
| R-07 | Archivo de logotipo malicioso            | SVG con scripts o archivo que agota memoria.                               | Baja/Media   | Alto    | Rechazo de SVG/GIF, validación por firma, límites de peso/dimensiones y recodificación.                    | Alta      |
| R-08 | Rechazo o retraso de la red publicitaria | AdSense no aprueba el sitio o tarda.                                       | Media        | Medio   | No depender de ingresos para operar; cumplir políticas y preparar slots vacíos.                            | Media     |
| R-09 | Competencia SEO                          | Mercado saturado con dominios consolidados.                                | Alta         | Medio   | Priorizar utilidad real, rendimiento, contenido original y medición.                                       | Media     |
| R-10 | Scripts de terceros degradan rendimiento | Publicidad/analítica elevan LCP o INP.                                     | Media        | Alto    | Carga diferida, presupuesto de JS, monitorización y posibilidad de desactivar.                             | Alta      |
| R-11 | Exposición de datos en analítica         | Un cambio futuro añade el payload a un evento.                             | Baja/Media   | Alto    | Lista permitida de parámetros, revisión de eventos y pruebas de red.                                       | Alta      |
| R-12 | Límites del cliente                      | Contenido largo + logotipo excede capacidad o rendimiento del dispositivo. | Media        | Medio   | Límites de contenido (3.3), ECC y mensaje específico al superar capacidad.                                 | Media     |
| R-13 | Pérdida de trabajo al recargar           | El usuario pierde el QR por no haber persistencia.                         | Media        | Bajo    | Aviso al salir con datos y expectativa clara en la interfaz; se acepta como límite del MVP.                | Baja      |

### 6.2. Dependencias externas

| ID   | Dependencia                                                          | Necesaria para  | Estado                                                                                                   |
| ---- | -------------------------------------------------------------------- | --------------- | -------------------------------------------------------------------------------------------------------- |
| D-01 | Librería de codificación QR compatible con estilos y ECC             | Generación      | `qr-code-styling@1.9.2` + `qrcode-generator@2.0.4`; implementada en `features/qr-generator/render/`      |
| D-02 | Librería de exportación PDF en cliente                               | Descarga PDF    | `jspdf@4.2.1` + `svg2pdf.js@2.9.0`; implementada en `features/qr-generator/export/`                      |
| D-03 | Definición de payloads WiFi, WhatsApp, `tel:`, `mailto:` y vCard 3.0 | Generación      | WiFi, vCard 3.0 y URL aprobados el 14/12/2026 (3.3); WhatsApp, teléfono y email según estándar propuesto |
| D-04 | Límites de logotipo y capacidad de contenido                         | Personalización | Propuestos en 3.3 y 3.4; implementados en `features/qr-generator/domain/logotype.ts` y `capacity.ts`     |
| D-05 | Dominio, hosting, HTTPS y sitemap                                    | Lanzamiento     | `generarunqr.com` confirmado (Q-10 cerrada); sitemap y robots en `app/`                                  |
| D-06 | Herramienta de analítica y estrategia de consentimiento              | Medición        | Umami como opción primaria (Q-03 cerrada); sin cookies (Q-04 cerrada); `components/analytics-script.tsx` |
| D-07 | Red publicitaria y sus políticas                                     | Monetización    | Google AdSense como opción (Q-05 cerrada); máximo dos slots, carga diferida                              |
| D-08 | Design System y prototipo existentes                                 | Interfaz        | Disponibles en `docs/design-system/` y `docs/prototype/`                                                 |

### 6.3. Decisiones a validar antes de implementar

| ID    | Decisión                             | Valor / estado                                                                                                                            | Responsable      |
| ----- | ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| VD-01 | Librería de codificación QR          | `qr-code-styling@1.9.2` + `qrcode-generator@2.0.4` — definida en M1, implementada en `features/qr-generator/render/`                      | Técnico          |
| VD-02 | Librería de PDF en cliente           | `jspdf@4.2.1` + `svg2pdf.js@2.9.0` — definida en M1, implementada en `features/qr-generator/export/`                                      | Técnico          |
| VD-03 | Versión de vCard                     | 3.0 — **aprobado** 14/12/2026                                                                                                             | Producto         |
| VD-04 | Modos de seguridad WiFi              | WPA/WPA2/WPA3 (identificador `WPA`), WEP heredado y abierta — **aprobado** 14/12/2026                                                     | Producto         |
| VD-05 | Tamaños de exportación               | PNG 256/512/1024/2048/4096 px; PDF 20/40/60/100/150 mm como ancho total con zona de silencio, A4 y escala 100 % — **aprobado** 14/12/2026 | Producto         |
| VD-06 | Límites de logotipo                  | PNG/JPEG/WebP, 1 MB, 1024², 20 % del área — implementados                                                                                 | Producto         |
| VD-07 | Herramienta de analítica             | Umami como opción primaria — **cerrada** (Q-03, §8.4)                                                                                     | Producto/Técnico |
| VD-08 | Consentimiento y cookies             | Según jurisdicción — **cerrada** (Q-04, §8.4)                                                                                             | Legal/Producto   |
| VD-09 | Red publicitaria                     | Google AdSense como opción — **cerrada** (Q-05, §8.4)                                                                                     | Negocio          |
| VD-10 | Países y jurisdicciones prioritarios | Sin definir — pendiente para v1.1                                                                                                         | Negocio          |

**Decisiones Q (Arquitectura §18):** Q-02 a Q-13 (tamaño PDF, analítica, consentimiento, AdSense, matriz dispositivos, WASM en CI, dominio, Sentry, slots publicitarios, WEP) están cerradas y registradas en §8.4; ninguna bloquea la implementación.

### 6.4. Roadmap por hitos

Sin fechas ni duraciones: no se conoce la capacidad del equipo. El orden es secuencial salvo donde se indique dependencia.

| Hito                                                | Objetivo                                         | Entregables                                                                                                                               | Dependencias                                   | Criterio de finalización                                                               |
| --------------------------------------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------- |
| **M1. Fundamentos** (Completado)                    | Resolver decisiones que condicionan el alcance.  | Librería QR y PDF evaluadas; payloads y límites confirmados; matriz de navegadores; estrategia de analítica, consentimiento y publicidad. | Aprobación del PRD                             | VD-01, VD-02 y VD-06 a VD-10 documentadas y viables; VD-03 a VD-05 ya aprobadas.       |
| **M2. Generación núcleo** (Completado)              | Implementar los siete tipos estáticos.           | Selector, formularios, validaciones, normalización y generación en cliente.                                                               | M1                                             | Los siete payloads se verifican con un decodificador de referencia y pruebas manuales. |
| **M3. Personalización y vista previa** (Completado) | Incorporar estilo con protección de legibilidad. | Colores, presets, patrones, esquinas, margen, tamaño, logotipo, contraste y vista previa en vivo.                                         | M2                                             | Paridad vista previa/estilo y estilos aprobados en pruebas de escaneo.                 |
| **M4. Exportación y descarga** (Completado)         | Entregar archivos utilizables.                   | PNG, SVG y PDF; nombres; confirmación y errores; paridad.                                                                                 | M2, M3                                         | Los tres formatos abren, decodifican e imprimen correctamente.                         |
| **M5. Responsive y accesibilidad** (Completado)     | Asegurar uso multidispositivo y AA.              | Ajustes 390/768/1440; teclado; foco; lector de pantalla; barra fija móvil.                                                                | Flujo funcional completo                       | Matriz responsive y auditoría de accesibilidad aprobadas.                              |
| **M6. SEO, analítica y publicidad** (Completado)    | Preparar adquisición y monetización.             | Metadatos, sitemap, robots, datos estructurados, eventos, slots y consentimiento.                                                         | Estructura de página y decisiones de servicios | Validaciones SEO, eventos y anuncios completadas sin CLS ni bloqueos.                  |
| **M7. QA y lanzamiento** (Completado)               | Verificar preparación de producción.             | Regresión completa, matriz de escaneo, rendimiento, checklist y plan de incidencias.                                                      | Hitos anteriores                               | Checklist de la sección 10 completo o con excepciones aprobadas.                       |

### 6.5. Despliegue por fases

| Fase             | Contenido                                                                                                                                                            | Estado                     |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| **MVP (Fase 1)** | Todo lo marcado Must y Should de 3.2; siete tipos; personalización acotada; PNG/SVG/PDF; responsive; SEO técnico; analítica esencial; hasta dos slots publicitarios. | Completado                 |
| **v1.1**         | Mejoras derivadas de datos de uso: ajustes de presets/patrones, textos de ayuda, correcciones de legibilidad, mejoras de conversión.                                 | Candidato, no comprometido |
| **v2.0**         | Evaluación de QR dinámicos, historial local, más idiomas, API o cuentas, solo con evidencia y decisión explícita.                                                    | Candidato, no comprometido |

Ninguna fase posterior puede introducirse silenciosamente en el MVP: requiere actualizar este PRD.

---

## 7. QA y aceptación

### 7.1. QA funcional

- Los siete tipos con campos obligatorios, opcionales y todos sus límites.
- Normalización de URL con los casos aprobados de 3.3.1 (con y sin esquema, y rechazo de esquemas no admitidos).
- WiFi en WPA, WPA2, WPA3, WEP y abierta, con y sin red oculta; confirmación de que la contraseña no aparece en logs ni en el nombre del archivo.
- vCard 3.0 con todos los campos, campos opcionales vacíos, acentos, comas, punto y coma y saltos de línea; importación en contactos de Android e iOS.
- Validación de entradas, mensajes de error y conservación de datos.
- Caracteres especiales, acentos, emojis y saltos de línea.
- Cambio de tipo sin pérdida de datos de otros formularios durante la sesión.
- Actualización de la vista previa y estado «desactualizado».
- Colores, presets, patrones, esquinas, margen y tamaño.
- Carga, sustitución y eliminación de logotipo; rechazo de SVG, GIF y archivos sobredimensionados.
- Descargas PNG, SVG y PDF; nombre y extensión; apertura, decodificación e impresión.
- PDF impreso a escala 100 %: ancho total de 20/40/60/100/150 mm con zona de silencio incluida, cuadrado y centrado en A4.
- Errores de descarga y reintento sin pérdida de configuración.
- Comportamiento con adblocker y con anuncio no disponible.

### 7.2. Matriz de escaneo

Mínimo obligatorio antes del lanzamiento. Cada combinación se prueba con los estilos por defecto y con los presets habilitados.

| Lector                        | Android gama media | Android gama alta | iPhone (iOS 16+) |
| ----------------------------- | ------------------ | ----------------- | ---------------- |
| Cámara nativa del sistema     | Obligatorio        | Obligatorio       | Obligatorio      |
| Google Lens                   | Obligatorio        | Obligatorio       | —                |
| WhatsApp (escáner integrado)  | Obligatorio        | Obligatorio       | Obligatorio      |
| Aplicación basada en ZXing    | Obligatorio        | —                 | —                |
| Lector de escritorio / webcam | —                  | —                 | Obligatorio      |

Casos mínimos: QR estándar; combinaciones de color admitidas; cada patrón y esquina; QR con logotipo; texto de 1000 caracteres; URL con y sin esquema (incluidos los casos de 3.3.1); WiFi en WPA, WPA2, WPA3, WEP y abierta, con y sin red oculta; WhatsApp con y sin mensaje; email con asunto y cuerpo; vCard 3.0 con distintos campos, incluidos opcionales vacíos y caracteres especiales; caracteres no latinos.

**Registro obligatorio:** dispositivo, sistema, lector, configuración del QR, resultado y fallo observado. Un estilo que no supere la matriz se corrige o se retira antes del lanzamiento.

### 7.3. QA responsive

| Dispositivo | Referencia | Verificación                                                                                  |
| ----------- | ---------- | --------------------------------------------------------------------------------------------- |
| Escritorio  | 1440 × 900 | Flujo completo, vista previa visible al editar, sin solapamientos.                            |
| Tablet      | 768 × 1024 | Dos columnas cuando corresponda, panel de personalización sin tapar el QR.                    |
| Móvil       | 390 × 844  | Sin zoom obligatorio, sin scroll horizontal, barra de descarga accesible, teclados correctos. |

Se prueba además rotación, zoom al 200 % y texto ampliado sin pérdida de funcionalidad.

### 7.4. QA de accesibilidad

- Recorrido completo solo con teclado, incluidos selector, personalización y descarga.
- Foco visible y orden lógico en los tres breakpoints.
- Etiquetas programáticas, instrucciones y errores asociados (`aria-describedby`, `aria-invalid`).
- Anuncios de estado por `aria-live` para generación y descarga.
- Contraste de texto y controles según AA; ningún estado depende solo del color.
- Prueba con lector de pantalla (NVDA o VoiceOver) en el flujo principal.
- Objetivo WCAG 2.2 AA; auditoría con axe y revisión manual.

### 7.5. QA de rendimiento

| Medición                                   | Herramienta                                             | Condición                      |
| ------------------------------------------ | ------------------------------------------------------- | ------------------------------ |
| LCP, INP, CLS en móvil y escritorio        | Lighthouse (modo móvil) y datos de campo cuando existan | Con y sin scripts de terceros  |
| Peso y solicitudes de red                  | Chrome DevTools / WebPageTest                           | JS inicial ≤ 250 kB comprimido |
| Generación y actualización de vista previa | Pruebas repetidas en dispositivo de referencia          | p95 ≤ 500 ms y ≤ 200 ms        |
| Estabilidad al cargar anuncios             | Medición de CLS antes/después                           | CLS ≤ 0,1                      |
| Funcionamiento con bloqueador              | Navegador con extensión activa                          | Layout y flujo intactos        |

### 7.6. Puertas de salida (release gates)

El MVP no se publica hasta que se cumplan **todas**:

1. Los siete tipos generan payloads correctos y verificados con decodificador independiente.
2. Todos los requisitos Must tienen criterios de aceptación superados.
3. La matriz de escaneo de 7.2 pasa sin fallos críticos.
4. PNG, SVG y PDF abren, decodifican e imprimen correctamente; el PDF respeta la geometría aprobada (20/40/60/100/150 mm de ancho total con zona de silencio, cuadrado, centrado en A4 y escala 100 %).
5. La vista previa y los archivos coinciden (FR-032).
6. El flujo funciona en los tres breakpoints y con teclado.
7. No hay defectos abiertos de severidad crítica o alta.
8. No hay hallazgos críticos de seguridad o privacidad; el contenido no se transmite.
9. Core Web Vitals dentro de los objetivos de NFR-001 a NFR-003 o excepción documentada y aprobada.
10. SEO técnico validado y página indexable.
11. Los anuncios están etiquetados y no interfieren; el sitio funciona sin ellos.
12. Política de privacidad publicada y consentimiento implementado cuando corresponda.

---

## 8. Supuestos y preguntas abiertas

### 8.1. Decisiones confirmadas

- Producto: GenerarUnQR, aplicación web gratuita de códigos QR estáticos.
- Sin registro, login, cuenta, dashboard, historial ni nube.
- Siete tipos: URL, WiFi, WhatsApp, teléfono, texto, email y vCard.
- Personalización con colores, presets, patrones, esquinas, logotipo, tamaño y margen.
- Vista previa fiel y descarga en PNG, SVG y PDF.
- Generación y exportación **íntegramente en el cliente** (confirmado para esta versión).
- Modelo publicitario con posible Google AdSense; SEO como canal relevante.
- Fuera de alcance: QR dinámicos, seguimiento, API, cuentas y pagos.
- Payloads aprobados el 14/12/2026: vCard 3.0 con su mapeo de campos, WiFi con WPA/WPA2/WPA3 → `WPA`, WEP heredado y abierta, y URL con `https://` implícito y conservación de `http://`/`https://` (3.3).
- PDF aprobado el 14/12/2026: 20/40/60/100/150 mm como ancho total del símbolo con zona de silencio incluida, cuadrado, centrado en A4 y a escala 100 % (3.4, 3.6).
- Analítica: Umami como opción primaria (Q-03 cerrada), sin cookies (Q-04 cerrada), seis eventos con parámetros cerrados (FR-037, 5.5).
- Dominio definitivo: `generarunqr.com` (Q-10 cerrada).
- El desarrollo técnico de estas decisiones consta en `docs/03-technical/GENERARUNQR-TECHNICAL-ARCHITECTURE-DECISIONS.md` §18.3 (D-01 a D-04).

### 8.2. Supuestos de trabajo

- La interfaz estará inicialmente solo en español.
- La librería QR (`qr-code-styling@1.9.2` + `qrcode-generator@2.0.4`) y la de PDF (`jspdf@4.2.1` + `svg2pdf.js@2.9.0`) se eligieron en M1 y están implementadas.
- El hosting es estático y el dominio definitivo es `generarunqr.com` (Q-10 cerrada).
- El proyecto Next.js existente (`generarunqr-web/`, Next.js 16.5.1) es la base de implementación.
- El Design System y el prototipo de `docs/` se usan como referencia; este PRD no los redefine.
- El límite de texto (1000 caracteres) sigue siendo una propuesta y puede ajustarse tras las pruebas de capacidad; los tamaños de exportación y los formatos de payload están aprobados (8.1).

### 8.3. Decisiones que requieren validación

Ninguna para la Fase 1: VD-01, VD-02, VD-07, VD-08 y VD-09 están cerradas (6.3, §8.4). VD-10 (países y jurisdicciones prioritarios) queda pendiente para v1.1.

### 8.4. Preguntas abiertas

| ID   | Pregunta                                                            | Decisión registrada                                                                                                                                                            | Estado      |
| ---- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| Q-02 | ¿Qué tamaño de PDF es el predeterminado?                            | **60 mm** — coincide con `defaultPdfSize` en `features/qr-generator/domain/style.ts`. Confirmado en §3.4 (PDF 20/40/60/100/150 mm, 60 mm como predeterminado).                 | **Cerrada** |
| Q-03 | ¿Qué herramienta de analítica se implementará?                      | **Umami** como opción primaria; analítica sin cookies, adaptador propio en `lib/analytics.ts`, seis eventos con parámetros cerrados (Arquitectura §5.8).                       | **Cerrada** |
| Q-04 | ¿Qué solución de consentimiento y cookies se usará?                 | **Sin cookies**; consentimiento según jurisdicción y red publicitaria elegida (PRD 5.6). Ningún evento incluye contenido del QR.                                               | **Cerrada** |
| Q-05 | ¿Qué red publicitaria se usará?                                     | **Google AdSense** como opción, sujeta a elegibilidad y aprobación; máximo dos slots por página con altura reservada y etiqueta «Publicidad» (PRD 5.6).                        | **Cerrada** |
| Q-08 | ¿Cuál es la matriz mínima de navegadores y dispositivos?            | **5 lectores × 3 dispositivos** para la matriz física de escaneo; requisitos WCAG 2.2 AA y pruebas axe (Arquitectura §5.9, PRD 7.1).                                           | **Cerrada** |
| Q-09 | ¿Se usa WASM en CI?                                                 | **No**. No se usa WebAssembly; el renderizador y los exportadores son librerías de cliente estándar (`qr-code-styling`, `jspdf`, `svg2pdf.js`).                                | **Cerrada** |
| Q-10 | ¿Cuál es el dominio definitivo?                                     | **generarunqr.com** — confirmado en `lib/config.ts` (`NEXT_PUBLIC_APP_URL` default en producción) y usado como `metadataBase` en `app/layout.tsx` y `app/page.tsx`.            | **Cerrada** |
| Q-11 | ¿Se usa Sentry para reporte de errores?                             | **Sí** — `@sentry/browser` con `sendDefaultPii: false`, _Session Replay_ desactivado y scrubbing de campos de formulario (Arquitectura §12).                                   | **Cerrada** |
| Q-12 | ¿Dónde se ubican los slots publicitarios?                           | **Máximo dos por página**, fuera del generador y de la vista previa, con altura reservada (`min-height`), carga diferida y etiqueta «Publicidad» (PRD 5.6, Arquitectura §5.8). | **Cerrada** |
| Q-13 | ¿Se valida la longitud exacta de WEP o basta con «no vacía y ≤ 63»? | **Basta con «no vacía y ≤ 63»** — WEP es modo heredado sin validación de longitud de clave específica (Arquitectura D-03, PRD 3.3.2).                                          | **Cerrada** |

Cerradas previamente el 14/12/2026: versión de vCard (3.0), modos de seguridad WiFi (WPA/WPA2/WPA3 → `WPA`, WEP y abierta) y normalización de URL con `https://` implícito. El resultado se registra en 3.3 y en la decisión técnica D-02/D-03/D-04 del documento de arquitectura.

### 8.5. Mejoras futuras posibles (no comprometidas)

Más estilos y presets, historial local, QR dinámicos, cuentas, analíticas de escaneo, API, generación masiva, internacionalización y herramientas para equipos. Ninguna forma parte del compromiso del MVP.

---

## 9. Documentación complementaria y referencias

Este PRD define producto, objetivos y límites. No duplica documentos especializados.

| Documento                                   | Ubicación / estado                                                  | Responsabilidad                                                                                 |
| ------------------------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Design System                               | `docs/design-system/`                                               | Tokens, componentes y patrones visuales. El PRD no los redefine.                                |
| Prototipo de diseño                         | `docs/prototype/`                                                   | Referencia visual del MVP (escritorio, tablet, móvil y estados).                                |
| Contribución                                | `docs/CONTRIBUTING.md`                                              | Convenciones de trabajo y calidad.                                                              |
| CI/CD                                       | `docs/CI-CD.md`                                                     | Pipeline, validaciones y despliegue.                                                            |
| Comandos                                    | `docs/COMMANDS.md`                                                  | Comandos disponibles del proyecto.                                                              |
| User Stories & User Flows                   | Pendiente                                                           | Detalle de escenarios y recorridos.                                                             |
| Functional Specifications                   | Pendiente                                                           | Estados, reglas y comportamiento detallado.                                                     |
| UX/UI Specification                         | Pendiente                                                           | Interacción, copy y comportamiento responsive.                                                  |
| QR Generation & Compatibility Specification | Pendiente                                                           | Payloads, codificación, ECC y pruebas de escaneo.                                               |
| Technical Architecture & Decisions          | `docs/03-technical/GENERARUNQR-TECHNICAL-ARCHITECTURE-DECISIONS.md` | Decisiones técnicas, integraciones, ADR y aplicación de las decisiones aprobadas (v1.1, §18.3). |
| SEO & Content Strategy                      | Pendiente                                                           | Keywords, arquitectura de contenido y enlaces.                                                  |
| Monetization & Analytics Plan               | Pendiente                                                           | Publicidad, eventos, consentimiento y medición.                                                 |
| QA Test Plan                                | Pendiente                                                           | Casos de prueba ejecutables derivados de la sección 7.                                          |

**Regla de no duplicación:** el PRD fija _qué_ y _por qué_; los documentos especializados desarrollan _cómo_.

---

## 10. Checklist final de lanzamiento

### Producto y funcionalidad

- [ ] Los siete tipos están disponibles y generan payloads correctos.
- [ ] La normalización de URL produce los casos aprobados de 3.3.1 y rechaza esquemas no admitidos.
- [ ] WiFi emite `T:WPA` para WPA/WPA2/WPA3, `T:WEP` para WEP y `T:nopass` sin `P:` en abierta.
- [ ] La vCard 3.0 incluye `N`, `FN`, `VERSION:3.0` y solo los campos informados.
- [ ] Cada formulario valida y comunica errores junto al campo.
- [ ] Los límites de longitud se muestran y se respetan.
- [ ] El cambio de tipo conserva los datos de la sesión.
- [ ] La personalización incluida en el alcance funciona.
- [ ] La vista previa refleja todos los cambios.
- [ ] PNG, SVG y PDF se descargan con nombre y extensión correctos.
- [ ] Los errores permiten recuperarse sin perder configuración.

### Legibilidad y calidad

- [ ] La matriz de escaneo de 7.2 se completó sin fallos críticos.
- [ ] Se probaron colores, presets, patrones, esquinas y logotipo.
- [ ] La zona de silencio nunca es inferior a 4 módulos.
- [ ] El PDF mide 20/40/60/100/150 mm de ancho total con zona de silencio, es cuadrado, se centra en A4 y se imprime a escala 100 %.
- [ ] El contraste bloquea combinaciones ilegibles.
- [ ] Se probaron caracteres especiales, emojis y texto largo.

### Responsive y accesibilidad

- [ ] El flujo funciona en 390, 768 y 1440 px.
- [ ] No hay scroll horizontal involuntario.
- [ ] Todo el flujo se completa con teclado.
- [ ] El foco es visible y el orden es lógico.
- [ ] Formularios y errores son accesibles para lectores de pantalla.
- [ ] Se auditó WCAG 2.2 AA.

### Seguridad y privacidad

- [ ] Los logotipos se validan por tipo real y tamaño.
- [ ] No se aceptan SVG ni GIF como logotipo.
- [ ] El contenido no se envía a red, analítica ni logs.
- [ ] No se persiste el payload en el navegador.
- [ ] Se revisaron scripts y servicios de terceros.
- [ ] La política de privacidad describe el comportamiento real.
- [ ] El consentimiento aplicable está implementado.

### SEO y rendimiento

- [ ] Title, description y H1 están definidos y son únicos.
- [ ] Canonical y robots son correctos.
- [ ] Sitemap XML disponible y enviado.
- [ ] La página es indexable y los datos estructurados validan.
- [ ] Core Web Vitals medidos y dentro de objetivo o con excepción aprobada.
- [ ] Los anuncios no generan CLS inaceptable.

### Publicidad y operación

- [ ] Los anuncios están etiquetados como «Publicidad».
- [ ] Ningún anuncio imita controles ni descargas.
- [ ] Los slots no bloquean el flujo principal.
- [ ] El sitio funciona con bloqueador de anuncios.
- [ ] Existe monitorización básica y canal de incidencias.
- [ ] Las excepciones conocidas están documentadas y aprobadas.

---

## Apéndice A. Glosario

| Término          | Definición                                                                                         |
| ---------------- | -------------------------------------------------------------------------------------------------- |
| QR estático      | Código que contiene directamente los datos; cambiarlos requiere generar otro QR.                   |
| QR dinámico      | Código que dirige a una URL intermedia cuyo destino puede modificarse y medirse. Fuera de alcance. |
| Payload          | Contenido codificado dentro del QR.                                                                |
| Zona de silencio | Margen libre alrededor del QR que facilita su detección. Mínimo 4 módulos.                         |
| Módulo           | Unidad mínima (cuadrado) de un QR.                                                                 |
| ECC              | Corrección de errores del QR (L, M, Q, H). H resiste hasta ~30 % de daño.                          |
| vCard            | Formato estándar de tarjeta de contacto.                                                           |
| Vista previa     | Representación del QR antes de descargarlo.                                                        |
| Core Web Vitals  | Métricas de experiencia: LCP, INP y CLS.                                                           |
| MoSCoW           | Priorización Must / Should / Could / Won't.                                                        |
| CLS              | Cumulative Layout Shift; mide estabilidad visual.                                                  |

## Apéndice B. Principio de control de alcance

Toda solicitud nueva se evalúa contra el objetivo del MVP: permitir que una persona genere, personalice, previsualice y descargue un QR estático de forma gratuita y sin registro. Si una función no es necesaria para ese resultado, queda fuera de alcance hasta que exista evidencia y aprobación explícita.

---

_Fin del documento._

# Suite E2E — GenerarUnQR (Playwright)

Suite de testing end-to-end del frontend Next.js. Destined for human and CI execution (ADR-009).

## Ejecución

```bash
# Desde generarunqr-web/
npm run test:e2e          # todos los browsers (chromium, firefox, webkit)
npm run test:e2e:smoke    # subconjunto @smoke
npm run test:e2e:ui       # modo interactivo (UI)
npm run test:e2e:headed   # modo headed (browser visible)
npm run test:e2e:debug    # modo debug (inspector)
npm run test:e2e:report   # abrir el último reporte HTML
npm run typecheck:e2e     # typecheck estricto de la suite
```

La config reutiliza el dev server si ya corre en `http://127.0.0.1:3000`; si no, lo levanta (`webServer` en `playwright.config.ts`). Se puede sobreescribir con `PLAYWRIGHT_BASE_URL`.

## Estructura

```
e2e/
├── fixtures.ts              # test base: fixture `page` + collectors `monitoring`
├── test-data.ts             # inputs determinísticos, assets de logotipos, payloads XSS
├── helpers/
│   ├── generator.ts         # operaciones del generador + contratos de estados de preview
│   ├── monitoring.ts        # collectors de pageerror/consola/red/terceros/diálogos
│   └── download.ts          # verificación de archivo descargado (nombre, bytes, formato)
├── qr-generator.spec.ts     # flujos principales por tipo, gate de contraste, sticky
├── qr-types-journey.spec.ts # journey completo de los 7 tipos (formulario → 3 formatos)
├── mobile-390.spec.ts       # flujo móvil 390 px: descargas, barra accesible, teclados
├── navigation.spec.ts       # nav header, anclajes, Sheet móvil, FAQ, auditoría de footer
├── forms-validation.spec.ts # matriz negativa de validación (schema + dominio, FR-003)
├── customization.spec.ts    # presets, colores, patrones, esquinas, margen, reset, gate AA
├── logo-upload.spec.ts      # subidas válidas + matriz de rechazo (tipo/firma/peso/dims)
├── downloads.spec.ts        # PNG/SVG/PDF verificación de bytes + contrato de filename
├── accessibility.spec.ts    # escaneos axe-core (light/dark/listo/panel/móvil) + teclado
├── responsive.spec.ts       # viewports 393/768/1280/1440 vs breakpoints reales
├── security-privacy.spec.ts # XSS-como-dato, cero requests a terceros, JSON-LD breakout
├── seo-metadata.spec.ts     # title/OG/canonical/JSON-LD/robots/sitemap
├── reliability.spec.ts      # journey completo sin errores, borradores, sanidad de carga
└── test-data/assets/        # imágenes fixture (generadas con sharp, versionadas)
```

## Convenciones

- **Locators**: primero nombres accesibles (`getByRole`, `getByLabel`); ids de DOM solo donde son contratos estables (`#generador`, `#style-panel`, `#margin-slider`, `#size-select`). La imagen del QR en estado ready se localiza por su atributo `alt` porque el envoltorio del escenario usa `role="img"` (hijos presentacionales según ARIA), lo que puede podar el `<img>` interno del árbol de accesibilidad.
- **Esperas**: solo por condición (`expect`, `expect.poll`). Sin delays fijos.
- **Estados de preview** (verificado contra `preview-panel.tsx`): idle → "Tu código QR aparecerá aquí"; incomplete → "Aún faltan datos"; invalid → "Revisa los datos"; error → "Error al generar" + mensaje de dominio; ready → `<img alt="Código QR tipo X">`.
- **Tags**: `@smoke`, `@a11y`, `@security`, `@responsive`, `@seo`, `@download` — filtrar con `--grep`.
- **Fixture de monitoreo**: los collectors observan; las aserciones quedan explícitas en cada test para que el fallo señale la conducta exacta rota.

## Limitaciones conocidas (documentadas, no skopeadas en silencio)

- **Drag & drop de logotipo**: no se automatiza — Playwright no puede realizar HTML5 DnD con `File` reales de forma fiable. El handler de drop comparte `uploadFile` con el path del input (cubierto).
- **Decodificación del QR** (matriz de escaneo físico, puerta de salida del PRD): fuera del alcance de la automatización; los tests verifican formato/dimensiones del archivo, no escaneabilidad.
- **Tests de API**: la API NestJS (`generarunqr-api`) es un scaffold con un único endpoint `GET /` y sin rutas de negocio; se cubre con su propio harness Vitest + supertest (`npm run test:e2e` dentro de `generarunqr-api`). Los tests de API con Playwright quedan diferidos hasta que existan endpoints reales (Fase 2).
- **Observaciones a11y reportadas, no aseradas**: el texto de estado del preview puede ser podado del árbol de accesibilidad por el envoltorio `role="img"`; los cambios de estado no tienen región `aria-live` (WCAG 4.1.3, `StatusRegion` existe pero no está montada). Ver QA report.
- **Barra de descarga móvil**: no es fija (`DownloadBar` es estática bajo `lg`), por lo que `mobile-390.spec.ts` verifica que los controles de descarga sean accesibles y no generen scroll horizontal, sin asertar `position: fixed`.

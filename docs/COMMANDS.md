# Development Commands

Comandos de desarrollo, calidad, testing y compilación para **generarunqr** (`generarunqr-web/`).

Ejecutar desde `generarunqr-web/`.

## Frontend - Next.js / NPM

| Comando | Descripción |
|---|---|
| `npm install` | Instalar dependencias |
| `npm run dev` | Iniciar servidor de desarrollo de Next.js |
| `npm run build` | Compilar aplicación Next.js para producción |
| `npm run start` | Iniciar servidor de producción de Next.js |
| `npm run typecheck` | Verificar tipos con TypeScript (`tsc --noEmit`) |

## ESLint

| Comando | Descripción |
|---|---|
| `npm run lint` | Analizar código con ESLint |
| `npm run lint:fix` | Corregir errores automáticamente |

## Prettier

| Comando | Descripción |
|---|---|
| `npm run format` | Formatear archivos |
| `npm run format:check` | Comprobar formato sin modificar archivos |

## Testing (Vitest)

| Comando | Descripción |
|---|---|
| `npm run test` | Ejecutar Vitest en modo watch |
| `npm run test:run` | Ejecutar tests una sola vez |
| `npm run test:coverage` | Generar reporte de cobertura con `@vitest/coverage-v8` |

## Testing (Playwright — E2E)

Requiere browsers instalados: `npx playwright install` (una vez). Reutiliza el dev server si ya corre en `http://127.0.0.1:3000`; si no, lo levanta solo. Suite destinada a ejecución humana/CI (ADR-009). Documentación completa en `generarunqr-web/e2e/README.md`.

| Comando | Descripción |
|---|---|
| `npm run test:e2e` | Ejecutar toda la suite (chromium, firefox, webkit) |
| `npm run test:e2e:smoke` | Subconjunto `@smoke` |
| `npm run test:e2e:ui` | Modo interactivo (UI) |
| `npm run test:e2e:headed` | Modo headed (browser visible) |
| `npm run test:e2e:debug` | Modo debug (inspector) |
| `npm run test:e2e:report` | Abrir el último reporte HTML |
| `npm run typecheck:e2e` | Typecheck estricto de la suite E2E |

Filtros útiles: `npx playwright test --grep @a11y`, `--project=chromium`, `--grep-invert @seo`.

## Quality Check

Ejecutar antes de realizar un commit:

```bash
cd generarunqr-web
npm run lint
npm run format:check
npm run typecheck
npm run typecheck:e2e
npm run test:run -- --passWithNoTests
npm run build
```

E2E (requiere dev server o que Playwright lo levante):

```bash
cd generarunqr-web
npm run test:e2e
```

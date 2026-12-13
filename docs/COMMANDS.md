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

## Quality Check

Ejecutar antes de realizar un commit:

```bash
cd generarunqr-web
npm run lint
npm run format:check
npm run typecheck
npm run test:run -- --passWithNoTests
npm run build
```

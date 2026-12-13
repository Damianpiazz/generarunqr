# Documentación del Pipeline CI/CD - generarunqr

Este documento describe la integración continua (CI) y la automatización de seguridad configuradas para la aplicación Next.js **generarunqr** (`generarunqr-web/`).

---

## 1. Arquitectura de Workflows

Todos los workflows se encuentran en `.github/workflows/`:

| Workflow | Archivo | Propósito |
| --- | --- | --- |
| Main CI | `.github/workflows/ci.yml` | Lint, formato, typecheck, tests unitarios y build de producción de Next.js |
| Security | `.github/workflows/security.yml` | Auditoría de vulnerabilidades de npm en pushes, PRs y ejecución semanal |
| Dependency Review | `.github/workflows/dependency-review.yml` | Revisión de vulnerabilidades y cambios en dependencias durante Pull Requests |
| Dependabot | `.github/dependabot.yml` | PRs semanales automáticos de actualización de dependencias para npm y GitHub Actions |

Todas las GitHub Actions de terceros están fijadas (pinned) a commit SHAs inmutables de 40 caracteres, los workflows se ejecutan con permisos mínimos (`permissions: contents: read`) y las ejecuciones obsoletas sobre la misma rama o PR se cancelan automáticamente mediante `concurrency`.

---

## 2. Ramas Soportadas y Matriz de Disparadores

| Workflow / Job | `push` a `develop` | `pull_request` -> `develop` | `push` a `main` | `pull_request` -> `main` | `schedule` (Lun 06:00 UTC) |
| --- | --- | --- | --- | --- | --- |
| `Frontend Lint` | Sí | Sí | Sí | Sí | No |
| `Frontend Format` | Sí | Sí | Sí | Sí | No |
| `Frontend Typecheck` | Sí | Sí | Sí | Sí | No |
| `Frontend Tests` | Sí | Sí | Sí | Sí | No |
| `Frontend Build` | Sí | Sí | Sí | Sí | No |
| `Security Audit - npm` | Sí | Sí | Sí | Sí | Sí |
| `Dependency Review` | No | Sí | No | Sí | No |

### Política de Ramas

- **`develop`** (rama de integración): ejecuta todas las validaciones de calidad y build de Next.js en cada push y PR.
- **`main`** (rama estable lista para producción): ejecuta las mismas validaciones de calidad, build y seguridad antes de integrar cambios. El CI nunca realiza commits automáticos, merges automáticos ni despliegues en cada push.

---

## 3. Jobs y Validaciones (`generarunqr-web/`)

- **Frontend Lint (`frontend-lint`):** `npm ci` + `npm run lint` (ESLint).
- **Frontend Format (`frontend-format`):** `npm ci` + `npm run format:check` (Prettier, respetando `generarunqr-web/.prettierignore`).
- **Frontend Typecheck (`frontend-typecheck`):** `npm ci` + `npm run typecheck` (`tsc --noEmit`).
- **Frontend Tests (`frontend-test`):** `npm ci` + `npm run test:run -- --passWithNoTests` (Vitest). Falla si algún test falla; pasa sin errores mientras no existan archivos de test.
- **Frontend Build (`frontend-build`):** `npm ci` + `npm run build` (`next build`).

---

## 4. Comandos Locales para Reproducir el CI

```bash
cd generarunqr-web

npm ci
npm run lint
npm run format:check
npm run typecheck
npm run test:run -- --passWithNoTests
npm run build
```

---

## 5. Configuración Requerida en GitHub y Protección de Ramas

Configura manualmente lo siguiente en **GitHub Repository Settings**:

1. **Crear la rama `develop`** (si aún no existe) a partir de `main`.
2. **Habilitar Dependency Graph y Dependabot alerts** en **Settings -> Code security and analysis** (requerido por `actions/dependency-review-action` y `dependabot.yml`).
3. **Branch Protection / Rulesets para `develop` y `main`**:
   - Requerir un Pull Request antes de hacer merge.
   - Requerir que pasen los siguientes status checks antes del merge (rama actualizada):
     - `Frontend Lint`
     - `Frontend Format`
     - `Frontend Typecheck`
     - `Frontend Tests`
     - `Frontend Build`
     - `Security Audit - npm`
     - `Dependency Review`
   - Restringir force pushes y eliminación de la rama.
4. **Permisos de Actions**:
   - En **Settings -> Actions -> General**, mantener los permisos de `GITHUB_TOKEN` en **Read repository contents and packages permissions** por defecto.

---

## 6. Política de Seguridad

- **npm audit (`security.yml`):** ejecuta `npm audit --omit=dev --audit-level=high`. Falla únicamente ante vulnerabilidades `high` o `critical` en dependencias de producción; los avisos `low` y `moderate` no rompen el CI. Nunca ejecuta `npm audit fix` automáticamente.
- **Dependency Review (`dependency-review.yml`):** bloquea PRs que introduzcan dependencias con vulnerabilidades de severidad `high` o `critical` (`fail-on-severity: high`).
- **Fijado de Actions y seguridad en forks:** todas las actions están fijadas a commit SHAs de 40 caracteres, no se almacenan secretos en los workflows y los jobs solo solicitan `contents: read`.

---

## 7. Solución de Fallos Comunes

- **ESLint `react-hooks/set-state-in-effect`:** evitar llamadas síncronas a `setState` dentro de `useEffect` (por ejemplo, usar `useSyncExternalStore` para suscripciones del browser o diferir callbacks de sincronización).
- **Prettier falla sobre archivos generados:** verificar que `generarunqr-web/.prettierignore` excluya `.next/`, `node_modules/`, `coverage/`. Ejecutar `npm run format` en `generarunqr-web/` para formatear los archivos fuente.

---

## 8. Cómo Agregar Nuevos Checks

1. Agregar un nuevo job independiente en `.github/workflows/ci.yml` (o un nuevo workflow si tiene un disparador o programación distinta).
2. Definir explícitamente `permissions: contents: read`, `timeout-minutes` y `defaults.run.working-directory: generarunqr-web`.
3. Fijar cualquier nueva GitHub Action a su commit SHA completo de 40 caracteres.
4. Agregar el `name` del job a los required status checks en la protección de ramas de GitHub y actualizar las tablas en `docs/CI-CD.md`.

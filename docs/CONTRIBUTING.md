# Contributing Guide - generarunqr

Thank you for wanting to contribute to generarunqr. To keep the codebase clean and organized, please follow these contribution guidelines.

---

## Branching Strategy

Pushing directly to the `main` branch is not allowed. All contributions must be made through **Feature Branches**.

### Branch Naming Format

- `feature/feature-name` (for new features)
- `fix/bug-description` (for bug fixes)
- `docs/documentation-improvements` (for documentation changes)
- `refactor/change-name` (for code improvements without logic changes)

---

## Workflow

1. **Sync**: Make sure you have the latest version of `main`:

   ```bash
   git checkout main
   git pull origin main
   ```

2. **Create a Branch**: Create your working branch:

   ```bash
   git checkout -b feature/new-feature
   ```

3. **Develop**: Write your code following the project standards.
4. **Verify**: Before pushing your changes, all checks must pass:

   - `npm run test` (unit tests)
   - `npm run lint` (linting)

5. **Commit**: Make descriptive commits in English following the commit convention (see next section).
6. **Pull Request (PR)**: Push your branch and open a PR against `main`. Include the PR template detailed below.

---

## Commit Convention (Conventional Commits)

We use [Conventional Commits](https://www.conventionalcommits.org/) with all commit messages written in English using the following format:

```
<type>(<scope>): <description>
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `refactor`: Code change that neither adds a feature nor fixes a bug
- `test`: Adding or updating tests
- `chore`: Build, tooling, or dependency changes
- `style`: Formatting changes that do not affect logic
- `perf`: Performance improvements

### Scope

Indicates the affected module or area. Examples:

- `backend`
- `frontend`
- `api`
- `donors`
- `auth`
- `db`
- `config`
- `readme`

### Description

Must be written in English, in imperative mood, with a lowercase first letter and no trailing period.

### Additional Rules

- All commit messages (header, body, and footers) must be written in English.
- Do not add co-authorship or AI agent attribution (for example, `Co-Authored-By` trailers) to commits.

### Examples

```
feat(backend): add donor creation endpoint
fix(frontend): fix login form validation
docs(readme): update installation instructions
refactor(api): extract authentication logic to middleware
feat(donors): add date filter search
chore(backend): update dependencies
```

---

## Code Standards

- **Linting**: Run `npm run lint` before every commit.
- **Typing**: Do not use `any` in TypeScript. Define interfaces or types for everything.
- **Documentation**: If you add a complex feature or change the existing structure, update the corresponding documentation (`ARCHITECTURE.md`, `README.md`, etc.).
- **Tests**: Every new feature must include unit or integration tests as appropriate.

---

## Pull Request Template

Every Pull Request must include the following structure in its description:

```markdown
## Description

<!-- Explain what changes you are introducing and why they are necessary -->

## Type of Change

- [ ] feat: new feature
- [ ] fix: bug fix
- [ ] docs: documentation changes
- [ ] refactor: code improvement without logic changes
- [ ] test: test changes
- [ ] chore: tooling or dependencies

## How It Was Tested

<!-- Describe the steps to verify the changes -->

## Checklist

- [ ] Local tests pass
- [ ] Linting passes
- [ ] Commit convention was followed (commits in English)
- [ ] Branch has a descriptive name
- [ ] Unnecessary console.log statements or comments were removed
- [ ] Documentation was updated if necessary
```

---

## Pull Request Checklist

Before opening a PR, verify the following:

- [ ] Do all local tests pass?
- [ ] Does linting pass without errors?
- [ ] Does the branch have a descriptive name matching the defined format?
- [ ] Do all commits follow Conventional Commits in English?
- [ ] Were `console.log` statements or unnecessary comments removed?
- [ ] Was documentation updated if necessary?
- [ ] Does the PR include the full template in its description?

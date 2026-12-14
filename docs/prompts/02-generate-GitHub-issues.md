# Task: Generate GitHub Issues from PRD

Act as a Senior Product Manager and Technical Project Manager.

Your task is to analyze the document `GENERARUNQR-PRD-MVP-PHASE-1.md` and transform its requirements into actionable GitHub Issues within the current repository.

## 1. Analyze the PRD

- Read the entire `GENERARUNQR-PRD-MVP-PHASE-1.md` document and `GENERARUNQR-TECHNICAL-ARCHITECTURE-DECISIONS.md`.
- Understand the product scope, MVP objectives, functional requirements, technical requirements, and acceptance criteria.
- Identify the main features, components, dependencies, and implementation tasks.
- Focus exclusively on Phase 1 (MVP).
- Do not introduce features or requirements that are not supported by the PRD.

## 2. Break Down the Work

Organize the requirements into logical, manageable GitHub Issues.

Each issue should:
- Represent one clearly defined task or deliverable.
- Be specific, actionable, and independently understandable.
- Have a clear scope.
- Avoid unnecessary fragmentation.
- Include enough technical detail for a developer to implement it.
- Include measurable acceptance criteria.

Group related issues logically using labels or GitHub Milestones when appropriate.

## 3. Issue Structure

Use the following structure for every issue:

### Title
A concise, descriptive title using clear action-oriented language.

### Description
Explain what needs to be implemented and why.

### Context
Include the relevant information extracted from the PRD.

### Scope
Clearly define what is included and, when necessary, what is excluded.

### Acceptance Criteria
Provide a checklist of testable conditions that must be met before closing the issue.

### Technical Considerations
Include relevant architecture, implementation details, dependencies, or constraints identified in the PRD.

### Dependencies
Reference other issues that must be completed first, when applicable.

## 4. Labels and Organization

Use appropriate labels when available:

- `feature`
- `enhancement`
- `bug`
- `documentation`
- `backend`
- `frontend`
- `database`
- `testing`
- `infrastructure`
- `priority:high`
- `priority:medium`
- `priority:low`

Before creating labels, check which labels already exist in the repository. Reuse existing labels whenever possible.

Do not create duplicate labels.

## 5. Execution: Create GitHub Issues

Use the GitHub integration or GitHub CLI (`gh`) to interact with the current repository.

Before creating issues:
1. Identify the current repository.
2. Verify that the PRD exists and can be read.
3. Inspect existing open and closed issues.
4. Avoid creating duplicate or overlapping issues.
5. Determine the appropriate implementation order.

Then create the issues directly in GitHub.

For each issue:
- Assign an appropriate title.
- Include the complete description.
- Apply relevant labels.
- Set priority when supported by the repository conventions.
- Reference related issues when possible.

## 6. Quality Requirements

- Every issue must be actionable.
- Acceptance criteria must be verifiable.
- Avoid vague tasks such as "Implement the feature."
- Do not duplicate requirements across multiple issues unnecessarily.
- Do not invent technical decisions that are not supported by the PRD.
- Keep all issues aligned with the MVP scope.
- Ensure the resulting backlog is suitable for a development team.

## 7. Final Report

After creating the issues, provide a summary containing:

- Total number of issues created.
- List of created issues with their GitHub URLs.
- Issues grouped by feature or development area.
- Dependencies between issues.
- Any ambiguities or missing information found in the PRD.
- Requirements that could not be converted into actionable issues.

## Important Instructions

Execute the task, do not just provide recommendations or a proposed list of issues.

Create the GitHub Issues directly in the repository.

Do not modify the PRD file.

Do not create issues outside the Phase 1 MVP scope.

If an essential requirement is ambiguous, document the ambiguity rather than inventing an implementation.

At the end, ensure that all created issues are properly linked to the repository and that the final backlog represents the complete implementation plan for Phase 1.
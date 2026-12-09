# Working Rules

## Project purpose

This repository is for an LMS administration interface. The first delivery stage is the shared application shell: navigation, layout, responsive behavior, accessibility foundations, and reusable visual primitives. Page-specific features come later.

At documentation setup time, the repository contains no application source, package manifest, or dependency lockfile. Agents must treat the project files that are later added as the source of truth for the actual stack and conventions.

## Rules for coding agents

- Inspect the existing files, dependencies, scripts, and conventions before editing.
- Preserve the current project structure, naming, formatting, and implementation patterns once they exist.
- Make only the changes needed for the requested task. Avoid unrelated refactors, dependency changes, and generated files.
- Do not add state-management, backend, or data-fetching libraries until a real feature requires one.
- Keep this project’s LMS branding and content separate from Thinkific’s name and logo.
- Follow [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) for visual changes.
- Follow [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for architecture and placement changes.
- Build in stages, with the app shell first; do not implement page features while the shell is still being established unless explicitly requested.
- Use accessible labels, keyboard focus, semantic structure, and responsive behavior in all UI work.
- Do not create controls that look functional but have no implemented behavior. If behavior is out of scope, make the element visibly and semantically non-interactive.
- Report the files changed and call out any visual estimates or reference details that could not be verified.

## Required navigation

- Home — `/dashboard`
- Courses — `/courses`
- Categories — `/categories`
- Learning: Students — `/students`, Instructors — `/instructors`, Certificates — `/certificates`
- Engagement: Live Sessions — `/sessions`, Workshops — `/workshops`, Messages — `/messages`

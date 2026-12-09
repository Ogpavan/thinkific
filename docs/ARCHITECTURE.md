# Architecture

## Current project status

The repository now contains a minimal React 19.3.1 application using Vite 6.4.6, `@vitejs/plugin-react` 4.7.0, and `react-router-dom` 7.18.5. The app is intentionally shell-only; there is no backend, data-fetching layer, mock data, or state-management library.

## Intended structure

Prefer feature-based organization with a shared shell and reusable components. Adapt names and locations to the existing project conventions when they become available.

```text
src/
  app/                 # app entry, routing, providers that are actually needed
  components/          # reusable UI primitives and composed shell pieces
  features/
    dashboard/
    courses/
    categories/
    students/
    instructors/
    certificates/
    sessions/
    workshops/
    messages/
  styles/              # shared tokens and global styles, if the project uses this pattern
```

The current implementation maps this shape to `src/app`, `src/components`, `src/features/placeholder`, and `src/styles`. `src/main.jsx` owns the Vite entry point and browser router setup.

The first feature screen is `src/features/students/StudentsPage.jsx`. Its reusable grid primitive lives in `src/components/table/DataTable.jsx`; route-specific columns, rows, and toolbar behavior stay in the Students feature.

The shared app layout should own the navigation frame, grouped navigation, main content region, page title region, responsive behavior, and global focus treatment. Feature folders should own route-specific screens and components. Move these locations if the existing project already has an established convention.

## Routing

Use the existing `react-router-dom` router. `BrowserRouter` is mounted at the app entry point, the shared `AdminLayout` owns the shell route, and route refreshes are supported by Vite’s history fallback during development.

The shell must provide destinations for:

| Group | Label | Path |
| --- | --- | --- |
| — | Home | `/dashboard` |
| — | Courses | `/courses` |
| — | Categories | `/categories` |
| Learning | Students | `/students` |
| Learning | Instructors | `/instructors` |
| Learning | Certificates | `/certificates` |
| Engagement | Live Sessions | `/sessions` |
| Engagement | Workshops | `/workshops` |
| Engagement | Messages | `/messages` |

Each route should render inside the shared shell. A route destination may start as an honest, non-functional page boundary while its feature is out of scope, but navigation must not pretend that unfinished actions work.

`/students` renders the Students feature inside the shared shell. The page uses the shared table primitive for selection, sticky identity columns, responsive horizontal scrolling, and pagination framing; later list screens should reuse that primitive rather than create parallel table markup.

## Styling and tokens

Shared design tokens live in `src/styles/tokens.css`; global layout and responsive rules live in `src/styles/global.css`. Follow [`docs/DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md); do not scatter arbitrary visual constants through feature components.

## Dependencies and boundaries

Use existing dependencies first. Do not add state-management, backend, data-fetching, or other infrastructure libraries before a real feature demonstrates the need. Keep API/data concerns out of the shell until a feature contract exists.

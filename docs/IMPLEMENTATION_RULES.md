# Implementation Rules

## App-shell-first sequence

1. Inspect the actual scaffold, scripts, dependencies, and existing conventions.
2. Establish the shared tokens, global styles, and accessible layout foundation in the project’s existing styling system.
3. Build the shared app shell: navigation frame, grouped items, main content region, page heading area, and responsive behavior.
4. Wire the required routes using the router already in the project.
5. Add reusable primitives for navigation items, buttons, surfaces, headings, controls, and focus states.
6. Verify every route, active state, keyboard path, narrow-screen layout, and visual estimate before adding page features.
7. Add feature-specific screens only in later, explicitly requested work.

## Required behavior

- The shell must work at desktop and narrow viewport widths without clipped or inaccessible navigation.
- All interactive elements need accessible names, semantic roles, visible keyboard focus, and sensible focus order.
- Use the same shared components and tokens across all shell routes; do not duplicate near-identical controls or styles.
- Navigation active state must be derived from the current route and remain understandable without color alone.
- Do not add placeholder interactions that appear functional but do nothing. Keep unfinished actions out of the UI or mark them honestly as unavailable.
- Prefer the project’s existing dependencies and conventions. Avoid infrastructure additions until a real feature requires them.
- Keep the LMS product identity separate from Thinkific branding.

## Completion reporting

When reporting completion, list every file changed, note what was verified, and explicitly describe any visual estimate or reference detail that was inaccessible. Do not claim exact font names, color values, spacing measurements, icon assets, breakpoints, or interaction behavior unless they were verified from the project or an accessible reference.

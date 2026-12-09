# Design System

## Reference status

The authenticated Thinkific admin page was inspected in the in-app browser at a 1438px desktop viewport and a 390px mobile viewport on 2026-11-15. Values below are verified when marked “Verified”; secondary roles not exposed by the reference remain estimates.

| Area | Verified detail | Working rule until the reference is available |
| --- | --- | --- |
| Typography | **Verified:** body uses Inter, 16px, 400 weight, 22px line height; the main reference heading uses Poppins, 40px, 400 weight, 48px line height. | Use Inter for body/navigation and Poppins for major page headings. |
| Colors | **Verified:** canvas `#f6f8fb`; sidebar/surfaces `#ffffff`; body text `#383f4d`; heading text `#12151a`; active accent `#2a4ecc`. | Secondary muted, focus, success, and soft-accent roles are implementation estimates until separately verified. |
| Spacing | **Verified:** desktop sidebar is 308px; nav rows are 40px high with 8px vertical margins; desktop main padding is `32px 24px 32px 32px`. | Keep spacing on the shared scale and use the verified layout measurements for shell geometry. |
| Borders and radii | **Verified:** the reference cards use a 1px `rgba(40, 45, 55, 0.1)` border and approximately `31px 23px` padding. | The current app uses square card edges at the user’s direction. Keep buttons at the small radius; reserve rounded shapes for avatars and the sidebar collapse control. |
| Icon style | **Verified:** navigation exposes 24px inline SVG icons with filled paths; the reference uses a consistent Phosphor-like silhouette family. | Reuse matching accessible SVG paths where applicable. Do not use emoji or unrelated icon families. |
| Navigation states | **Verified:** default nav text is `#383f4d`; hover uses `rgb(242, 251, 255)` with dark text; active uses `#2a4ecc` text/icon without a dark filled tile; active + hover keeps the blue text/icon and adds the pale blue fill. | Preserve this state hierarchy and keep focus treatment visible. |
| Controls | **Verified:** primary reference buttons are 48px high with an 8px radius and blue fill. | Keep shell-only controls semantic and functional; exact control variations are feature-specific. |
| Users table | **Verified on the authenticated All Users page:** page title is Poppins `32px/40px`; toolbar controls are `40px` high with an `8px` radius; table headers are `49px`, data rows are `56px`, and table text is `14px` Inter. | Reuse the shared table component, keep wide tables horizontally scrollable, and preserve sticky identity columns on narrow viewports. |
| Responsive behavior | **Verified:** at 390px the sidebar becomes a drawer and the top bar is 52px high with a menu affordance and current page title. | Preserve drawer access, focus, and readable content at narrow widths. |

## Token contract

Future implementation should expose shared semantic tokens from one theme/token location, using the project’s established styling mechanism once the application scaffold exists. Feature screens must consume these roles rather than inventing local values.

- Typography: `font.family.body`, `font.size.body`, `font.size.label`, `font.size.heading`, `font.weight.regular`, `font.weight.medium`, `font.weight.semibold`, `line.height.body`.
- Color: `color.canvas`, `color.surface`, `color.surface-muted`, `color.text`, `color.text-muted`, `color.border`, `color.border-strong`, `color.navigation`, `color.navigation-active`, `color.focus`.
- Spacing: `space.1` through `space.6`, on a shared scale whose numeric values are verified or explicitly marked as estimates.
- Shape: `radius.sm`, `radius.md`, `radius.lg`, `border.default`.
- Motion: `motion.fast`, `motion.standard`, and a reduced-motion rule.

If a token value is estimated, record that status in the implementation report and update it when the reference exposes a verifiable value.

## Icon and branding rules

Use accessible, matching reference SVG assets by reusing matching paths when those assets can be accessed and licensed for this project. The reference DOM exposed inline SVG paths rather than a downloadable icon package; the shell reuses matching filled SVG silhouettes for applicable LMS navigation concepts and uses close equivalents for concepts absent from the reference. Never use emoji, text glyphs, or unrelated icon styles.

The LMS must use its own product name, content, and branding. Do not reproduce Thinkific’s name or logo.

## Component rules

Use shared primitives for navigation items, grouped navigation, buttons, inputs, surfaces, headings, and focus treatment. Every state must be visually distinguishable without relying on color alone where possible. Keep layout and token decisions centralized so later screens inherit the shell consistently.

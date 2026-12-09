# Product Direction

## Audience and purpose

The product is an LMS administration workspace for people who manage learning programs: administrators, course operators, instructors, and other staff responsible for learners, teaching, credentials, and engagement.

Its purpose is to give that audience a clear place to navigate and manage the LMS. The initial experience is the shared admin shell; page-level workflows will be added after the shell is stable.

## Initial navigation

- Home — `/dashboard`
- Courses — `/courses`
- Categories — `/categories`
- Learning
  - Students — `/students`
  - Instructors — `/instructors`
  - Certificates — `/certificates`
- Engagement
  - Live Sessions — `/sessions`
  - Workshops — `/workshops`
  - Messages — `/messages`

## Current scope

1. Build the shared shell: app layout, navigation, route destinations, responsive behavior, accessible states, and shared components.
2. Add page features one area at a time. The Students route now provides the first reusable list-screen pattern; other routes remain shell destinations until their workflows are requested.

## Assumptions

- **Assumption:** the listed routes are the first navigable destinations and do not yet imply a backend contract.
- **Assumption:** the main audience needs an admin-style desktop workspace that remains usable on narrower screens.
- **Assumption:** “Learning” and “Engagement” are navigation group labels, not separate routed pages.
- **Assumption:** the visual reference is an inspiration for the shell, not permission to copy Thinkific branding, name, or logo.

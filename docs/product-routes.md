# Academy Product Routes & Information Architecture

This document tracks the route map and implementation phases for `kybern-academy-web` in accordance with the Kybern V2 Frontend Playbook.

## Phase 1: Public Catalogue & Application Journey

- `/academy` — Value proposition, active cohorts, curriculum highlights, and course discovery.
- `/academy/cohorts/[cohortId]` — Course overview, schedule, prerequisites, curriculum detail, and fee information.
- `/apply` — Email access request / confirmation; non-enumerating one-time link flow.
- `/apply/application` — Resume-or-start application, autosaved drafts, step progress, submission handoff.
- `/apply/payment` — Provider handoff and return / reconciliation UI (never marking payment successful until API confirms).

## Phase 2: Identity & Learner Workspace

Academy navigation uses the Gateway workspace projection to offer learner and
instructor links. Generic sign-in takes instructor-only accounts to their
teaching workspace; explicit local redirects still apply. Sign-out recovers a
session-bound CSRF token when a tab has none and retries only an explicit CSRF
rejection, once. It does not revoke the separate Admin session.

- `/login` — Gateway session login, instructor invitation handoff, and credential operations.
- `/first-login-password` — Required permanent-password update after a privileged instructor invitation; changing it revokes the current session and returns the instructor to sign in.
- `/password-setup` — Request a new one-time first-password link for an eligible verified account.
- `/set-password` — Create a password from the emailed setup link, then sign in for learner access.
- `/verify-email` — Verification link confirmation.
- `/password-reset` — Password recovery flow.
- `/learn` — Learner overview, enrolled courses, upcoming sessions.
- `/learn/courses/[courseId]` — Course workspace, syllabus, class recordings, resources.
- `/learn/assignments` — Assignment briefs, deadlines, private document uploads, previews before/after submission, immutable revision history and submission status.
- `/learn/discussions` — Course topic discussions and announcements.
- `/labs` — Shared Break-It Labs catalogue; `/learn/labs` redirects here. Public solutions and authenticated course labs use this entry point.
- `/learn/notifications` — Activity and system notifications.
- `/learn/settings` — Shared basic account profile editing, notification preferences, appearance and security.

## Phase 3: Instructor Workspace

- `/instructors` (or `/instructor`) — Instructor Workspace Overview, KPI statistics, and active teaching pillars.
- `/instructor/curriculum` — Week-by-week curriculum design, module/resource authoring, and formal submission to platform administrators for review.
- `/instructor/sessions` — Live session scheduling, rescheduling, cancellations, attendance roster tracking, and session recording publishing.
- `/instructor/assignments` — Weekly assignment authoring, published-week selection, scheduling, submission settings, and roster summaries.
- `/instructor/grading` — Submission review, immutable revision history, scores and learner feedback.
- `/instructor/labs` — Break-It Labs exploit fix evaluation, review decisions, and official winner selection.
- `/instructor/courses` — Exact-course operational report and read-only learner evidence roster.
- `/instructor/discussions` — Course conversation, thread creation, and instructor replies.
- `/instructor/notifications` — Private activity inbox and versioned notification preferences.
- `/instructor/settings` — Editable basic account names, sign-in identity, password-reset request, and browser sign-out.

Course reports use the existing instructor-authorized reporting routes, requiring `academy.reporting.read` and an active assignment for the exact course. The public catalogue is not evidence of an instructor assignment; authorized teaching discovery uses `/v1/academy/teaching/cohorts` and `/v1/academy/teaching/cohorts/{cohortId}/courses`. Curriculum version discovery uses `/v1/academy/courses/{courseId}/curricula`.

- `/accept-invitation` — Academy-owned instructor invitation acceptance and first credential setup. The administrator portal only initiates the invitation; Academy handles acceptance, sign-in, and first-login password change.

> **Note on Administration**: As defined in `ADR-0002` and the canonical repository strategy, all administrative operations (`/v1/admin/*`, cohort management, curriculum review, student disciplinary lifecycle, operational reporting rollups) belong to the dedicated **`kybern-admin-web`** application (`admin.kybernnexus.com`).

## Layout & Component Boundaries

- `(marketing)`: Public header with navigation, theme toggle, and apply call to action.
- `(application)`: Distraction-free stepper layout with autosave indicators and clear recovery paths.
- `(learner)`: App shell with accessible sidebar navigation, breadcrumbs, and live session updates.
- `(instructor)`: Educator workspace with class schedule controls, attendance sheets, and grading interfaces.

## Basic account profiles

Student and instructor names use Identity-owned GET/PUT `/v1/auth/profile`.
The caller is session-derived; PUT requires CSRF and an expected version.
Conflicts preserve edits and require an explicit reload/discard. Sign-in email,
submitted application names and graduation/alumni records are separate.

### Graduation certificate verification

- `/learn/graduation` shows the learner's approved certificate per enrollment
  and offers its private PDF download.
- `/verify/[certificateID]` is public and excluded from indexing. It shows only
  certificate ID, recorded graduate name, course and award date.
- Certificate identity/name are graduation snapshots; account profile changes
  and alumni-directory unpublication do not alter the award.

### Admissions confirmation lifecycle

Email-link confirmation is a single-use action outside the query cache. A
memory-only confirmation attempt prevents component remounts from re-consuming
a link; tokens are not query keys or browser storage. An anonymous
`GET /v1/auth/me` response does not invalidate admissions work. An expired
Identity session still clears account caches. Invalid or expired links remain
distinct from service failures.

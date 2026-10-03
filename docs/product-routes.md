# Academy Product Routes & Information Architecture

This document tracks the route map and implementation phases for `kybern-academy-web` in accordance with the Kybern V2 Frontend Playbook.

## Phase 1: Public Catalogue & Application Journey

- `/academy` — Value proposition, active cohorts, curriculum highlights, and course discovery.
- `/academy/cohorts/[cohortId]` — Course overview, schedule, prerequisites, curriculum detail, and fee information.
- `/apply` — Email access request / confirmation; non-enumerating one-time link flow.
- `/apply/application` — Resume-or-start application, autosaved drafts, step progress, submission handoff.
- `/apply/payment` — Provider handoff and return / reconciliation UI (never marking payment successful until API confirms).

## Phase 2: Identity & Learner Workspace

- `/login` — Gateway session login, credential operations.
- `/verify-email` — Verification link confirmation.
- `/password-reset` — Password recovery flow.
- `/learn` — Learner overview, enrolled courses, upcoming sessions.
- `/learn/courses/[courseId]` — Course workspace, syllabus, class recordings, resources.
- `/learn/assignments` — Assignment briefs, deadlines, submission status.
- `/learn/discussions` — Course topic discussions and announcements.
- `/learn/notifications` — Activity and system notifications.

## Phase 3: Instructor Workspace

- `/instructors` (or `/instructor`) — Instructor Workspace Overview, KPI statistics, and active teaching pillars.
- `/instructor/curriculum` — Week-by-week curriculum design, module/resource authoring, and formal submission to platform administrators for review.
- `/instructor/sessions` — Live session scheduling, rescheduling, cancellations, attendance roster tracking, and session recording publishing.
- `/instructor/assignments` — Weekly coding assignment authoring, student repository inspection, and grading queue.
- `/instructor/labs` — Break-It Labs exploit fix evaluation, review decisions, and official winner selection.
- `/accept-invitation` — Instructor invitation token acceptance and credential establishment.

> **Note on Administration**: As defined in `ADR-0002` and the canonical repository strategy, all administrative operations (`/v1/admin/*`, cohort management, curriculum review, student disciplinary lifecycle, operational reporting rollups) belong to the dedicated **`kybern-admin-web`** application (`admin.kybernnexus.com`).

## Layout & Component Boundaries

- `(marketing)`: Public header with navigation, theme toggle, and apply call to action.
- `(application)`: Distraction-free stepper layout with autosave indicators and clear recovery paths.
- `(learner)`: App shell with accessible sidebar navigation, breadcrumbs, and live session updates.
- `(instructor)`: Educator workspace with class schedule controls, attendance sheets, and grading interfaces.

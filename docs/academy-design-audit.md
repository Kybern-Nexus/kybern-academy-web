# Academy approved-design audit — 2026-10-04

## Scope and result

Reviewed the 24 numbered HTML designs in `preview/`, in the order defined by `00-academy-implementation-order.html`, against the running Academy web application. Files 98 and 99 are legacy references outside that sequence. Desktop screenshot pairs were captured for each primary screen using the supplied student and instructor accounts. Credentials were used only for sign-in and are not stored in this report.

The reviewed primary layouts follow the numbered references. This is not a certification that every populated detail, modal, error, permission, or responsive state is pixel-identical: the live database has no published public labs or alumni profiles and little learner activity. The API-supported empty and read-only states deliberately replace sample preview records. The assigned-course total remains deferred at the user's request.

Corrections made during this audit:

- Preview 24: shared split instructor-access shell for invitation acceptance, sign-in, and first-login password setup, including the approved colors, branding, access steps, form typography, and sign-in heading. Existing authentication and password-change behavior is preserved.
- Preview 04: compact admissions header with theme control and exit link; marketing footer removed from application routes.
- Preview 20: learner-progress heading aligned with the approved course-report screen.
- Preview 15: scheduling dialog aligned with the approved title and course/week fields. Dialog has focus handling, Escape dismissal, a labeled close control, and correctly associated input labels.

## Screen coverage

“Reviewed” means the reference and live primary page were inspected; it does not imply all data-dependent states were exercised.

| Preview | Production screen | Live coverage and limits |
| --- | --- | --- |
| 01 | Homepage | Reviewed; actual open cohorts and tuition; labs/alumni empty states. |
| 02 | Public/shared Break-It Labs | Reviewed; empty public listing. No published scenario exists for a live detail comparison. General and learner navigation use the same `/labs` route. |
| 03 | Alumni | Reviewed; empty listing. Published alumni profiles and capstones are unavailable for live detail review. |
| 04 | Application flow | Entry screen reviewed and admissions shell corrected. Existing application/payment forms inspected in source; no new application or payment submitted. |
| 05 | Onboarding | Reviewed with real enrollment context; unavailable session/community data shown honestly. |
| 06 | Learner dashboard and assignments | Dashboard and assignment empty state reviewed; actual enrollments displayed. No learner submission created. |
| 07 | Course workspace | Published week reviewed; actual curriculum, absent sessions/materials. Populated recordings and session detail require real records. |
| 08 | Progress and results | Reviewed with current API evidence; no fabricated grades, attendance, or completion. |
| 09 | Capstone and graduation | Reviewed with current eligibility and empty capstone state. No capstone submission, approval, or graduation performed. |
| 10 | Learner threads | Reviewed; empty list. Populated thread/reply detail not available. |
| 11 | Tuition and billing | Reviewed with the student's actual paid tuition. No charge, refund, or payment mutation performed. |
| 12 | Learner settings | Reviewed account and preference structure. Identity editing unavailable in current API. |
| 13 | Learner notifications | Reviewed actual notifications and delivery-preference structure. |
| 14 | Instructor overview | Reviewed actual course metrics and empty activity. Assigned-course total remains unavailable/deferred. |
| 15 | Instructor sessions | Reviewed empty schedule and populated curriculum-week scheduling dialog. No session created. Attendance, reschedule and replay states need real session records. |
| 16 | Curriculum studio | Reviewed actual approved version and two weeks for Cloud Native Infrastructure & Kubernetes. Assigned instructor read succeeds; approved content remains locked. Draft mutation not performed. |
| 17 | Grading queue | Reviewed empty queue. Populated grading UI and optimistic revisions covered by unit fixtures, not live grading. |
| 18 | Instructor assignments | Reviewed empty list and create dialog with actual published weeks. No assignment created. |
| 19 | Instructor labs | Reviewed empty management list. Populated fixes/reviews require real lab records. |
| 20 | Instructor courses | Reviewed actual course report, two active learners and learner evidence panel. Only recorded evidence is shown. |
| 21 | Instructor threads | Reviewed empty course thread list. No message or moderation action performed. |
| 22 | Instructor notifications | Reviewed real notification and preference layout. |
| 23 | Instructor account | Reviewed actual identity/security layout. No password change or security-setting mutation performed. |
| 24 | Instructor invitation/authentication | Corrected sign-in visually compared with the reference; instructor signs in with the updated password. Invitation and first-login share that shell; no invitation token available and no password change performed during the audit. |

## Data and API boundaries

Production Academy entity data comes from API clients. A source search found no preview sample names or dummy/sample entity records in production page and component code; test fixtures are isolated to tests. Static marketing copy, instructional illustrations, input examples, and initial form defaults are not learner records.

The API still governs enrollment requirements for lab writes. It exposes no lab-comment endpoint, assigned-course discovery/global totals, profile editing, learner certificate download, or integrated Academy file upload. These capabilities are not simulated. Curriculum reads now allow active exact-course instructors with the existing permission; content writes retain the creator restriction.

## Responsive and quality checks

Representative homepage, public labs, admissions, learner dashboard, and instructor curriculum layouts checked at a real 390 × 844 Chrome viewport. Document widths were 390px, with no horizontal overflow. This is a responsive spot check, not a visual audit of every screen at every breakpoint. The temporary viewport override was reset afterward.

Final checks passed: TypeScript, ESLint, all 105 unit tests across 25 files, and the webpack production build (43 generated pages).

Local comparison screenshots are under `/tmp/kybern-design-audit/` and are temporary evidence, not production assets. Do not import preview example records or publish private learner screenshots.

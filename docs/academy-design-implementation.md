# Numbered Academy designs

Production routes follow the sequence in `preview/00-academy-implementation-order.html`.
The HTML previews remain design references; their sample records are never imported into production.

| Preview | Production route |
| --- | --- |
| 01 Homepage | `/` and `/academy` catalogue |
| 02 Public Break-It Labs | `/labs`, `/labs/[labId]` |
| 03 Alumni | `/alumni`, `/alumni/[slug]` |
| 04 Application and payment | `/apply`, `/apply/application`, `/apply/payment`, existing authentication routes |
| 05 Onboarding | `/learn/onboarding`, reachable from dashboard |
| 06 Dashboard and assignments | `/learn`, `/learn/assignments`, `/learn/courses` |
| 07 Course workspace | `/learn/courses/[courseId]`, dynamic published weeks and sessions |
| 08 Progress and results | `/learn/progress` |
| 09 Capstone and graduation | `/learn/graduation` |
| 10 Threads | `/learn/discussions` |
| 11 Tuition and billing | `/learn/billing` |
| 12 Profile and settings | `/learn/settings` |
| 13 Notifications | `/learn/notifications` |
| 14 Instructor dashboard | `/instructor` |
| 15 Instructor live sessions | `/instructor/sessions` |
| 16 Instructor curriculum studio | `/instructor/curriculum` |
| 17 Instructor grading queue | `/instructor/grading` |
| 18 Instructor assignments | `/instructor/assignments` |
| 19 Instructor Break-It Labs | `/instructor/labs` |
| 20 Instructor courses and learner evidence | `/instructor/courses` |
| 21 Instructor threads | `/instructor/discussions` |
| 22 Instructor notifications | `/instructor/notifications` |
| 23 Instructor account and security | `/instructor/settings` |
| 24 Instructor invitation and access | `/accept-invitation`, `/login?redirect=/instructor`, `/first-login-password` |

All entity records, prices, dates, grades, attendance, revisions, and notification preferences come from generated-contract API clients. Learner and public API failures show errors rather than sample records. Public discovery and authenticated learner data remain separate. Theme preference is local; account notification preferences are persisted through the API.

## Contract limits

- The contract accepts stored-file metadata for assignment submissions, but defines no file-upload or presigned-upload operation. The previous UI sent a filename as an object key without uploading bytes. File attachments are unavailable until the storage integration exists; repository links and notes remain functional.
- The identity contract exposes account email and status, but provides no profile-edit operation. Settings displays those values without a simulated save action.
- Capstone approval and review history are available. There is no learner certificate-download operation or learner graduation-record endpoint; the UI does not fabricate a certificate or graduation record.
- Email notification preference is stored intent for a future provider adapter. Settings offers working in-app preferences rather than suggesting that notification emails are delivered.

The `/learn/preview` and `/apply/preview` routes redirect to production flows. Earlier HTML explorations remain outside the implementation sequence. The instructor dashboard and live-session routes use previews 14 and 15. Curriculum, grading and assignments now follow previews 16–18. Curriculum loads actual version content, saves with the server timestamp, confirms removals and review submission, and locks approved or in-review versions. Newly created versions have a bookmarkable URL so they can be reopened after refresh. Assignments and grading use separate routes, actual paginated rosters, optimistic checks, and empty score inputs for ungraded work. Assigned-course discovery and global instructor totals are not exposed by the current contract. Exact-course reports use the existing reporting endpoints when permitted; no sample metrics are substituted.

## Verification

See [the dated screen audit](academy-design-audit.md) for the 24-screen review, live state coverage, quality gates, and limits. Preview sample records are not evidence that a populated production state has been exercised.

## Shared Labs and instructor verification

Both the general navigation and learner sidebar open `/labs`; `/learn/labs` redirects there. Published scenarios are public and closed. The same page offers authenticated course labs, preserving the API’s enrollment requirements for submitting fixes. Anonymous course-view links show a sign-in gate without querying private data. The API has no lab comment endpoint, so comments are not simulated.

Instructor tests verify real curriculum hydration, server timestamp reuse across successive saves, locked approved versions, explicit grade entry, revision-aware grade publication, and failed roster states. Browser checks cover instructor assignment and grading empty states, live scheduling and assignment dialogs, actual course reports, and published curriculum content. Editing and populated grading states are covered by typed API fixtures; the audit did not create or grade real learner work.

## Instructor design correction pass

The instructor shell and action colors follow the approved HTML palette in both themes. Screens 19–23 now have dedicated instructor routes: lab management, course reports and learner evidence, threads, notifications with versioned preferences, and account/security. Live-session scheduling reads published version content through the instructor curriculum endpoint, rather than the learner-only curriculum route. Failed attendance and lab requests are displayed as errors, rather than empty successful results. Course selection remains accessible when a request is denied.

The supplied instructor was missing course assignments and `academy.reporting.read`. Following administrator authorization, a database transaction added assistant assignments to both courses in Autumn 2026 Cloud Systems Engineering, preserving their existing lead instructors and creating the canonical assignment outbox events. A separate report-reader role grants this account reporting access scoped by the API to its assigned courses. The required password change has since been completed. A separate creator-only curriculum-read restriction still denied the approved version. Following explicit approval to update the API, version reads now require curriculum-management permission and an active assignment to the exact course, without requiring authorship. Content replacement remains owner-only, and the editor renders another instructor’s draft read-only. Curriculum reviewers retain their existing non-draft access. The API does not currently provide assigned-course discovery or discussion author role metadata; unavailable totals are shown as unavailable, and moderation capabilities are not invented.

The October 4 audit covers all numbered primary screens. Instructor invitation, sign-in and first-login password pages now share the approved split access layout. Admissions uses its compact header, instructor course reports use the approved learner-progress heading, and scheduling uses an accessible dialog with linked field labels. Real published curriculum reads succeed for the assigned instructor. Remaining state-coverage limits are recorded in the audit rather than described as verified.

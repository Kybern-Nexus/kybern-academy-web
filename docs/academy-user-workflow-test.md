# Academy user workflow execution — 2026-10-04

Status: incomplete; awaiting API setup decision and an HTTPS meeting link.

## User-authorized scope

Exercise the instructor and student portals through the UI, persist activities through the API, and validate populated designs. Use a separate active QA cohort. Kubernetes upstream repository is authorized as a clearly labeled QA reference, not as student-authored work.

## Completed actions

- Instructor and student sign-in succeeded with the supplied credentials. Credentials are not stored in this report.
- Created QA cohort `b3e62bda-5b40-44d4-9f3f-4b6720436990` through the established admin browser session and normal create-cohort API. Code: `qa-academy-2026-10-04`; name: `QA validation · Academy user workflows · October 2026`; capacity: 2; teaching window: October 1–November 1, 2026. The cohort currently remains draft; API mutation logging confirmed its creation.
- Exercised the instructor assignment form against the real API. Rejected attempts created no assignments. Corrected UI validation for a future opening time, dates within the cohort schedule, and at least one permitted submission channel. Added a regression test.
- Inspected the instructor lab authoring form without creating a lab in the original cohort.
- As the student, saved a discussion-notification preference change, reloaded to verify persistence, restored the original enabled preference, and verified the save confirmation.
- Opened the student's actual settled tuition receipt; no financial transaction performed.
- Frontend typecheck, ESLint, all 106 unit tests in 25 files, and production webpack build passed after the validation fix.

## Findings requiring setup work

1. The 2026 teaching cohort starts November 9, 2026. The API correctly rejects assignments/labs outside its teaching window. Dates were not changed.
2. Admin and instructor selectors use the public catalogue endpoint. It intentionally lists only published courses in cohorts currently accepting applications. A newly created draft disappears from the admin list; active cohorts also cannot be discovered through this endpoint. The admin frontend currently has no correct authorized discovery route to use.
3. The current admin UI/API does not expose the necessary workflow to enroll an existing student into this isolated QA cohort without the paid admissions flow. No payment or enrollment record was fabricated.
4. A fresh admin tab has a session cookie but no mutation CSRF token and receives the expected CSRF rejection. Creation succeeded in the already established admin tab. No tokens were copied, logged, or exposed.

The user has been asked to authorize missing admin/teaching discovery and enrollment setup support, or supply an already provisioned active test course. Earlier authorization to change the API covered curriculum reads only; this broader work has not been performed pending a decision.

## Still to execute

- Provision and publish the QA course and approved curriculum, assign the instructor, and create an authorized test enrollment.
- Create/edit/open assignment; create/publish lab; create/reschedule/join session and inspect attendance; publish replay when a real replay URL is available.
- Student assignment submission and revision, lab fix and revision, discussion/reply actions, course views and notifications.
- Instructor grading/correction, lab review/winner workflow, discussion resolution, reports and student feedback verification.
- Populated-screen comparisons and responsive verification for the resulting records.

The full end-to-end test is not complete. Local evidence is in `/tmp/kybern-user-workflow-test/`; screenshots are not production assets.

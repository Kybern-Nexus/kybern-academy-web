# Academy user workflow execution — October 4–5, 2026

Status: core instructor/student coursework flow executed against the local API. This is not certification of every product flow or a fresh pixel-by-pixel audit of every approved screen.

## Authorized QA setup

The user authorized a separate active QA cohort, existing test accounts, a Kubernetes upstream repository as a labeled reference, the supplied meeting/replay links, and necessary API support. Credentials are never recorded here.

- Cohort: `b3e62bda-5b40-44d4-9f3f-4b6720436990`, `qa-academy-2026-10-04`. Active, capacity 2, teaching October 1–November 1, 2026; application window September 1–30. The initial draft used default dates; those were subsequently corrected through the draft schedule UI before course creation. Earlier statements that the initial dates were already correct were inaccurate.
- Published course: `edbadcdd-01cd-46f6-8807-80083f08481b`, `qa-k8s-2026`.
- Instructor-created curriculum: `77dc310d-e0f3-4a5d-ab8b-761b374b5fc4`, version 1. Saved, submitted, approved and published through instructor/admin UI.
- Active student enrollment: `3a1f5454-ef62-4290-8e0d-10fb43f772a4`. Explicit development QA fixture: no Billing payment, settlement or receipt. The fixture route is disabled by default and only configurable in development. The current gateway was restarted without its enablement flag after setup.
- Original cohorts and their financial records were not modified.

## Executed through the browser

| Workflow | Verified result |
| --- | --- |
| Instructor/student/admin sign-in | Normal cookie-session login; session expiration and reauthentication exercised. |
| Teaching discovery | Assigned QA and original teaching courses are discoverable without using the public admissions catalogue. |
| Curriculum | Instructor saved week and labeled upstream material; administrator approved and published; student sees actual published content. |
| Assignment authoring | Created and edited the QA selector-mismatch assignment before opening. Opens October 4 at 21:33 Lagos; due October 11 at 18:00. |
| Student assignment | Submitted and revised the written QA answer using `https://github.com/kubernetes/kubernetes` solely as a reference. Revision 2 persisted. |
| Grading | Instructor graded revision 2 at 90/100, then corrected feedback while retaining the score. Student sees passed status and corrected feedback. |
| Lab | Created and published `b2f42f57-756b-481b-a358-77cf6e687a86`. Open October 5 at 09:55–10:15 Lagos. Student submitted two revisions; private official solution remained hidden during the open window. |
| Lab review/showcase | Instructor accepted revision 2 and selected it after natural closure with an explicit QA citation. Public detail exposes the official solution and selected written repair. |
| Sessions | Created and rescheduled the October 4 class. Created `93850488-c625-4fcc-b2e2-4209a5c0f785` for October 5, 10:00–10:30. Student joined through API; instructor attendance sheet shows recorded join at 10:00:12. Joining records a check-in; it does not prove completion of a Google Meet call. |
| Replay | Published the supplied Google Drive replay reference on the completed October 4 session. Student playback was verified inside the Academy modal, including pause, fullscreen entry and exit. New-tab opening is secondary. The supplied recording is reference material, not a claim it was recorded during the QA class. |
| Discussions | Student created a question and follow-up; instructor answered; student reacted and resolved the thread. Counts changed from 1 open/0 resolved to 0 open/1 resolved. |
| Notifications | Actual assignment-grade, lab-review, session and replay notifications appeared. Student marked a QA grade notification read; unread count decreased. No external email delivery claim. |
| Responsive player | Embedded replay fits a 390×844 phone viewport. Temporary viewport override restored. |
| Earlier account checks | Student preferences saved, reloaded and restored; existing settled tuition receipt opened without performing a transaction. |

## Issues found and corrected

- Lab form sent trailing whitespace from pasted YAML, causing HTTP 400. Payload now trims surrounding whitespace while preserving internal formatting; regression coverage added.
- Session UI hid joining during the API's allowed 15-minute early join window. Controls now use the same time window and update as time passes; live and early scheduled cases covered.
- Submission, lab-winner and attendance queries used inner joins to optional admissions profiles, silently dropping QA learners. Left joins retain actual records and do not fabricate names. Reporting migration 41 similarly preserves enrollment evidence with the actual user ID as its unnamed display fallback.
- Discussion UI sent a status filter unsupported by the API and counted all threads as resolved. It now paginates real records and derives accurate status counts/filters; regression coverage added.
- Passed assignment still offered a revision form although the API disallows resubmission. It now shows the closed revision state.
- Google Drive replay opened an external tab by default. It now embeds the actual preview player in the approved modal with fullscreen and an optional external link. Native media URLs use inline video controls.

## Validation

- Academy: typecheck, ESLint, 119 tests across 29 files, and production webpack build passed after the final player changes.
- API: `go test ./...` passed. Isolated PostgreSQL assignment, attendance, lab, reporting and development-fixture regressions passed, including missing-profile evidence visibility. Migration 41 applied locally, clean.
- Admin: typecheck, 13 tests, report-page lint (warnings only), and production webpack build passed. The full admin lint baseline still has unrelated errors.
- Screenshots: `/tmp/kybern-user-workflow-test/`, including `qa-student-feedback.jpg`, `qa-course-populated.jpg`, `qa-replay-inside-portal.jpg`, `qa-replay-mobile.jpg`, and QA lab/grade confirmations.

## Remaining coverage limits

- Full payment/admissions/provider transactions were not run; the QA fixture deliberately avoids real charges.
- File-upload submission support remains outside this execution; repository submission was used as authorized.
- Cancellation, capstone review, graduation/certificate issuance and alumni publication were not exercised through the browser in this run.
- Administrator overview report displayed zero totals despite populated QA coursework; its cause remains under investigation. An API failure now shows an error and retry instead of silently presenting zero totals.
- This run validates populated coursework and replay states; it does not establish that every screen/state matches the HTML previews exactly. Existing assigned-course totals were explicitly deferred by the user.
- Google Drive access and playback depend on the source file permissions. The supplied link played successfully in this browser; no sharing permissions were changed.

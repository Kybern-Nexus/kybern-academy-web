import { apiClient } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

export type Cohort = components["schemas"]["Cohort"];
export type Course = components["schemas"]["Course"];
export type CohortListSuccess = components["schemas"]["CohortListSuccess"];
export type CourseListSuccess = components["schemas"]["CourseListSuccess"];
export type ApplicationProgressSuccess =
  components["schemas"]["ApplicationProgressSuccess"];
export type ApplicationProgress = components["schemas"]["ApplicationProgress"];
export type ApplicationSubmissionSuccess =
  components["schemas"]["ApplicationSubmissionSuccess"];
export type CheckoutSuccess = components["schemas"]["CheckoutSuccess"];
export type ApplicationProfileInput =
  components["schemas"]["ApplicationProfileInput"];
export type ApplicantSessionSuccess =
  components["schemas"]["ApplicantSessionSuccess"];
export type LearnerEnrollment = components["schemas"]["LearnerEnrollment"];
export type LearnerEnrollmentListSuccess =
  components["schemas"]["LearnerEnrollmentListSuccess"];
export type CurriculumContent = components["schemas"]["CurriculumContent"];
export type CurriculumWeek = components["schemas"]["CurriculumWeek"];
export type CurriculumMaterial = components["schemas"]["CurriculumMaterial"];
export type CurriculumContentSuccess =
  components["schemas"]["CurriculumContentSuccess"];
export type CreateCurriculumRequest =
  components["schemas"]["CreateCurriculumRequest"];
export type CurriculumVersion = components["schemas"]["CurriculumVersion"];
export type CurriculumSuccess = components["schemas"]["CurriculumSuccess"];
export type ReplaceCurriculumContentRequest =
  components["schemas"]["ReplaceCurriculumContentRequest"];
export type CurriculumWeekInput = components["schemas"]["CurriculumWeekInput"];
export type CurriculumMaterialInput =
  components["schemas"]["CurriculumMaterialInput"];

export type CreateClassSessionRequest =
  components["schemas"]["CreateClassSessionRequest"];
export type RescheduleClassSessionRequest =
  components["schemas"]["RescheduleClassSessionRequest"];
export type CancelClassSessionRequest =
  components["schemas"]["CancelClassSessionRequest"];
export type PublishSessionRecordingRequest =
  components["schemas"]["PublishSessionRecordingRequest"];
export type AttendanceRosterSuccess =
  components["schemas"]["AttendanceRosterSuccess"];
export type AttendanceRosterEntry =
  components["schemas"]["AttendanceRosterEntry"];

export type AssignmentDraftRequest =
  components["schemas"]["AssignmentDraftRequest"];
export type UpdateAssignmentRequest =
  components["schemas"]["UpdateAssignmentRequest"];
export type AssignmentSubmissionListSuccess =
  components["schemas"]["AssignmentSubmissionListSuccess"];
export type AssignmentSubmissionRosterEntry =
  components["schemas"]["AssignmentSubmissionRosterEntry"];
export type GradeAssignmentRequest =
  components["schemas"]["GradeAssignmentRequest"];
export type AssignmentGradeSuccess =
  components["schemas"]["AssignmentGradeSuccess"];

export type ReviewLabRequest = components["schemas"]["ReviewLabRequest"];
export type SelectLabWinnerRequest =
  components["schemas"]["SelectLabWinnerRequest"];
export type LabSubmissionListSuccess =
  components["schemas"]["LabSubmissionListSuccess"];
export type LabSubmissionRosterEntry =
  components["schemas"]["LabSubmissionRosterEntry"];
export type LabReviewSuccess = components["schemas"]["LabReviewSuccess"];
export type LabWinnerSuccess = components["schemas"]["LabWinnerSuccess"];
export type ClassSession = components["schemas"]["ClassSession"];
export type ClassSessionListSuccess =
  components["schemas"]["ClassSessionListSuccess"];
export type JoinClassSessionSuccess =
  components["schemas"]["JoinClassSessionSuccess"];
export type AttendanceHistorySuccess =
  components["schemas"]["AttendanceHistorySuccess"];
export type SessionRecording = components["schemas"]["SessionRecording"];
export type Assignment = components["schemas"]["Assignment"];
export type AssignmentListSuccess =
  components["schemas"]["AssignmentListSuccess"];
export type AssignmentSubmission =
  components["schemas"]["AssignmentSubmission"];
export type AssignmentSubmissionSuccess =
  components["schemas"]["AssignmentSubmissionSuccess"];
export type SubmitAssignmentRequest =
  components["schemas"]["SubmitAssignmentRequest"];
export type AssignmentGrade = components["schemas"]["AssignmentGrade"];
export type AssignmentSubmissionRevision =
  components["schemas"]["AssignmentSubmissionRevision"];
export type BreakItLab = components["schemas"]["BreakItLab"];
export type LabListSuccess = components["schemas"]["LabListSuccess"];
export type LabSuccess = components["schemas"]["LabSuccess"];
export type LabSubmission = components["schemas"]["LabSubmission"];
export type LabSubmissionSuccess =
  components["schemas"]["LabSubmissionSuccess"];
export type SubmitLabRequest = components["schemas"]["SubmitLabRequest"];
export type LabSubmissionRevision =
  components["schemas"]["LabSubmissionRevision"];
export type LabSubmissionReview = components["schemas"]["LabSubmissionReview"];
export type EnrollmentBilling = components["schemas"]["EnrollmentBilling"];
export type EnrollmentBillingSuccess =
  components["schemas"]["EnrollmentBillingSuccess"];
export type EnrollmentInstallmentPlan =
  components["schemas"]["EnrollmentInstallmentPlan"];
export type EnrollmentInstallment =
  components["schemas"]["EnrollmentInstallment"];
export type BillingReceipt = components["schemas"]["BillingReceipt"];
export type DiscussionThread = components["schemas"]["DiscussionThread"];
export type DiscussionReply = components["schemas"]["DiscussionReply"];
export type DiscussionThreadSuccess =
  components["schemas"]["DiscussionThreadSuccess"];
export type DiscussionReplySuccess =
  components["schemas"]["DiscussionReplySuccess"];
export type DiscussionThreadListSuccess =
  components["schemas"]["DiscussionThreadListSuccess"];
export type DiscussionDetailSuccess =
  components["schemas"]["DiscussionDetailSuccess"];
export type DiscussionThreadRequest =
  components["schemas"]["DiscussionThreadRequest"];
export type DiscussionReplyRequest =
  components["schemas"]["DiscussionReplyRequest"];
export type ResolveDiscussionRequest =
  components["schemas"]["ResolveDiscussionRequest"];
export type DiscussionReactionMutationSuccess =
  components["schemas"]["DiscussionReactionMutationSuccess"];
export type DiscussionReactionRemovalSuccess =
  components["schemas"]["DiscussionReactionRemovalSuccess"];
export type AcademyNotification = components["schemas"]["AcademyNotification"];
export type NotificationSuccess = components["schemas"]["NotificationSuccess"];
export type NotificationListSuccess =
  components["schemas"]["NotificationListSuccess"];
export type NotificationUnreadCountSuccess =
  components["schemas"]["NotificationUnreadCountSuccess"];
export type NotificationReadAllSuccess =
  components["schemas"]["NotificationReadAllSuccess"];

import { clearCsrfToken } from "@/lib/auth/csrf";

/**
 * List public intakes with published courses, including closed registration.
 * GET /v1/academy/cohorts
 */
export async function listOpenCohorts(params?: {
  limit?: number;
  offset?: number;
}): Promise<CohortListSuccess> {
  return apiClient<CohortListSuccess>("/v1/academy/cohorts", {
    method: "GET",
    searchParams: params,
  });
}

/**
 * Retrieve a single cohort by its UUID or slug code.
 */
export async function getCohortById(
  cohortIdentifier: string,
): Promise<Cohort | null> {
  const result = await listOpenCohorts({ limit: 50 });
  const cohort = result.data.find(
    (c) => c.id === cohortIdentifier || c.code === cohortIdentifier,
  );
  return cohort || null;
}

/**
 * List published, positively priced courses, including closed registration.
 * GET /v1/academy/cohorts/{cohortID}/courses
 */
export async function listOpenCohortCourses(
  cohortID: string,
): Promise<CourseListSuccess> {
  return apiClient<CourseListSuccess>(
    `/v1/academy/cohorts/${cohortID}/courses`,
    {
      method: "GET",
    },
  );
}

export const listCohorts = listOpenCohorts;
export const listCohortCourses = listOpenCohortCourses;

/**
 * Request application access via magic link (non-enumerating).
 * POST /v1/academy/application-access/request
 */
export async function requestApplicationAccess(email: string): Promise<void> {
  await apiClient<void>("/v1/academy/application-access/request", {
    method: "POST",
    body: { email },
  });
}

/**
 * Confirm application access token.
 * POST /v1/academy/application-access/confirm
 */
// One-time confirmation is an action, not a refetchable query. Keep a bounded,
// memory-only attempt so remounts cannot consume the same link twice.
let applicationConfirmation: {
  token: string;
  request: Promise<ApplicantSessionSuccess>;
} | null = null;
export function confirmApplicationAccess(
  token: string,
  options: { retry?: boolean } = {},
): Promise<ApplicantSessionSuccess> {
  if (!options.retry && applicationConfirmation?.token === token)
    return applicationConfirmation.request;
  const request = apiClient<ApplicantSessionSuccess>(
    "/v1/academy/application-access/confirm",
    { method: "POST", body: { token } },
  );
  applicationConfirmation = { token, request };
  return request;
}

/**
 * Revoke applicant session and clear CSRF token.
 * POST /v1/academy/application-access/logout
 */
export async function logoutApplicationAccess(): Promise<void> {
  try {
    await apiClient<void>("/v1/academy/application-access/logout", {
      method: "POST",
    });
  } finally {
    clearCsrfToken();
  }
}

/**
 * Start or resume the authenticated applicant's application for a course.
 * POST /v1/academy/applications/start
 */
export async function startOrResumeApplication(
  cohortId: string,
  courseId: string,
): Promise<ApplicationProgressSuccess> {
  return apiClient<ApplicationProgressSuccess>(
    "/v1/academy/applications/start",
    {
      method: "POST",
      body: { cohortId, courseId },
    },
  );
}

/**
 * Retrieve current applicant draft/progress for a course.
 * GET /v1/academy/applications/progress
 */
export async function getApplicationProgress(
  courseId: string,
): Promise<ApplicationProgressSuccess> {
  return apiClient<ApplicationProgressSuccess>(
    "/v1/academy/applications/progress",
    {
      method: "GET",
      searchParams: { courseId },
    },
  );
}

/**
 * Replace the authenticated applicant's saved form snapshot (autosave).
 * PUT /v1/academy/applications/{applicationID}/draft
 */
export async function saveApplicationDraft(
  applicationId: string,
  profile: ApplicationProfileInput,
): Promise<ApplicationProgressSuccess> {
  return apiClient<ApplicationProgressSuccess>(
    `/v1/academy/applications/${applicationId}/draft`,
    {
      method: "PUT",
      body: profile,
    },
  );
}

/**
 * Validate complete form and hold a seat reservation.
 * POST /v1/academy/applications/{applicationID}/submit
 */
export async function submitApplicationForPayment(
  applicationId: string,
  paymentPlan: "full" | "installments" = "full",
): Promise<ApplicationSubmissionSuccess> {
  return apiClient<ApplicationSubmissionSuccess>(
    `/v1/academy/applications/${applicationId}/submit`,
    {
      method: "POST",
      body: { paymentPlan },
    },
  );
}

/**
 * Renew an expired seat reservation for an application.
 * POST /v1/academy/applications/{applicationID}/renew
 */
export async function renewApplicationReservation(
  applicationId: string,
): Promise<ApplicationSubmissionSuccess> {
  return apiClient<ApplicationSubmissionSuccess>(
    `/v1/academy/applications/${applicationId}/renew`,
    {
      method: "POST",
    },
  );
}

/**
 * Initialize or resume a server-priced Paystack checkout.
 * POST /v1/academy/applications/{applicationID}/checkout
 */
export async function initializeEnrollmentCheckout(
  applicationId: string,
): Promise<CheckoutSuccess> {
  return apiClient<CheckoutSuccess>(
    `/v1/academy/applications/${applicationId}/checkout`,
    {
      method: "POST",
    },
  );
}

/**
 * List the authenticated learner's active, completed, or pending course enrollments.
 * GET /v1/academy/enrollments/me
 */
export async function listMyEnrollments(): Promise<LearnerEnrollmentListSuccess> {
  return apiClient<LearnerEnrollmentListSuccess>("/v1/academy/enrollments/me", {
    method: "GET",
  });
}

/**
 * Read the published curriculum content (weeks, modules, materials) for an enrolled course.
 * GET /v1/academy/courses/{courseID}/curriculum
 */
export async function getPublishedCourseCurriculum(
  courseId: string,
): Promise<CurriculumContentSuccess> {
  return apiClient<CurriculumContentSuccess>(
    `/v1/academy/courses/${courseId}/curriculum`,
    {
      method: "GET",
    },
  );
}

/**
 * List class sessions for an enrolled course.
 * GET /v1/academy/courses/{courseID}/sessions
 */
export async function listCourseClassSessions(
  courseId: string,
  params?: { limit?: number; offset?: number },
): Promise<ClassSessionListSuccess> {
  return apiClient<ClassSessionListSuccess>(
    `/v1/academy/courses/${courseId}/sessions`,
    {
      method: "GET",
      searchParams: params,
    },
  );
}

/**
 * Read one class session and its published recordings.
 * GET /v1/academy/sessions/{sessionID}
 */
export async function getClassSession(
  sessionId: string,
): Promise<components["schemas"]["ClassSessionSuccess"]> {
  return apiClient<components["schemas"]["ClassSessionSuccess"]>(
    `/v1/academy/sessions/${sessionId}`,
    {
      method: "GET",
    },
  );
}

/**
 * Join a live class session, record learner attendance, and obtain the secure meeting URL.
 * POST /v1/academy/sessions/{sessionID}/join
 */
export async function joinClassSession(
  sessionId: string,
): Promise<JoinClassSessionSuccess> {
  return apiClient<JoinClassSessionSuccess>(
    `/v1/academy/sessions/${sessionId}/join`,
    {
      method: "POST",
    },
  );
}

/**
 * Retrieve the authenticated learner's attendance history for a course.
 * GET /v1/academy/courses/{courseID}/attendance/me
 */
export async function getMyAttendanceHistory(
  courseId: string,
  params?: { limit?: number; offset?: number },
): Promise<AttendanceHistorySuccess> {
  return apiClient<AttendanceHistorySuccess>(
    `/v1/academy/courses/${courseId}/attendance/me`,
    {
      method: "GET",
      searchParams: params,
    },
  );
}

/**
 * List assignments for an enrolled course.
 * GET /v1/academy/courses/{courseID}/assignments
 */
export async function listCourseAssignments(
  courseId: string,
  params?: { limit?: number; offset?: number },
): Promise<AssignmentListSuccess> {
  return apiClient<AssignmentListSuccess>(
    `/v1/academy/courses/${courseId}/assignments`,
    {
      method: "GET",
      searchParams: params,
    },
  );
}

/**
 * Get details for a single assignment.
 * GET /v1/academy/assignments/{assignmentID}
 */
export async function getAssignment(
  assignmentId: string,
): Promise<components["schemas"]["AssignmentSuccess"]> {
  return apiClient<components["schemas"]["AssignmentSuccess"]>(
    `/v1/academy/assignments/${assignmentId}`,
    {
      method: "GET",
    },
  );
}

/**
 * Retrieve the authenticated learner's submission and grading for an assignment.
 * GET /v1/academy/assignments/{assignmentID}/submissions/me
 */
export async function getMyAssignmentSubmission(
  assignmentId: string,
): Promise<AssignmentSubmissionSuccess> {
  return apiClient<AssignmentSubmissionSuccess>(
    `/v1/academy/assignments/${assignmentId}/submissions/me`,
    {
      method: "GET",
    },
  );
}

/**
 * Submit or append a revision to an assignment.
 * POST /v1/academy/assignments/{assignmentID}/submissions
 */
export async function submitAssignment(
  assignmentId: string,
  input: SubmitAssignmentRequest,
): Promise<AssignmentSubmissionSuccess> {
  return apiClient<AssignmentSubmissionSuccess>(
    `/v1/academy/assignments/${assignmentId}/submissions`,
    {
      method: "POST",
      body: input,
    },
  );
}

/**
 * List Break-It Labs for an enrolled course.
 * GET /v1/academy/courses/{courseID}/labs
 */
export async function listCourseLabs(
  courseId: string,
  params?: { limit?: number; offset?: number },
): Promise<LabListSuccess> {
  return apiClient<LabListSuccess>(`/v1/academy/courses/${courseId}/labs`, {
    method: "GET",
    searchParams: params,
  });
}

/**
 * Get one Break-It Lab challenge.
 * GET /v1/academy/labs/{labID}
 */
export async function getLab(labId: string): Promise<LabSuccess> {
  return apiClient<LabSuccess>(`/v1/academy/labs/${labId}`, {
    method: "GET",
  });
}

/**
 * Retrieve the authenticated learner's submission for a Break-It Lab.
 * GET /v1/academy/labs/{labID}/submissions/me
 */
export async function getMyLabSubmission(
  labId: string,
): Promise<LabSubmissionSuccess> {
  return apiClient<LabSubmissionSuccess>(
    `/v1/academy/labs/${labId}/submissions/me`,
    {
      method: "GET",
    },
  );
}

/**
 * Submit or revise a proposed solution fix for a Break-It Lab challenge.
 * POST /v1/academy/labs/{labID}/submissions
 */
export async function submitLabFix(
  labId: string,
  input: SubmitLabRequest,
): Promise<LabSubmissionSuccess> {
  return apiClient<LabSubmissionSuccess>(
    `/v1/academy/labs/${labId}/submissions`,
    {
      method: "POST",
      body: input,
    },
  );
}

/**
 * Retrieve tuition breakdown, payment status, installment schedule, and receipts for an enrollment.
 * GET /v1/academy/enrollments/{enrollmentID}/billing
 */
export async function getEnrollmentBilling(
  enrollmentId: string,
): Promise<EnrollmentBillingSuccess> {
  return apiClient<EnrollmentBillingSuccess>(
    `/v1/academy/enrollments/${enrollmentId}/billing`,
    {
      method: "GET",
    },
  );
}

/**
 * Initialize or resume checkout for the next server-priced installment.
 * POST /v1/academy/enrollments/{enrollmentID}/installment-checkout
 */
export async function initializeInstallmentCheckout(
  enrollmentId: string,
): Promise<CheckoutSuccess> {
  return apiClient<CheckoutSuccess>(
    `/v1/academy/enrollments/${enrollmentId}/installment-checkout`,
    {
      method: "POST",
    },
  );
}

/**
 * List discussion threads for a course.
 * GET /v1/academy/courses/{courseID}/discussions
 */
export async function listDiscussionThreads(
  courseId: string,
  params?: {
    category?: "learning" | "question" | "debugging";
    status?: "open" | "resolved" | "removed";
    limit?: number;
    offset?: number;
  },
): Promise<DiscussionThreadListSuccess> {
  return apiClient<DiscussionThreadListSuccess>(
    `/v1/academy/courses/${courseId}/discussions`,
    {
      method: "GET",
      searchParams: params,
    },
  );
}

/**
 * Create a new discussion thread in a course.
 * POST /v1/academy/courses/{courseID}/discussions
 */
export async function createDiscussionThread(
  courseId: string,
  input: DiscussionThreadRequest,
): Promise<DiscussionThreadSuccess> {
  return apiClient<DiscussionThreadSuccess>(
    `/v1/academy/courses/${courseId}/discussions`,
    {
      method: "POST",
      body: input,
    },
  );
}

/**
 * Get a single discussion thread with its replies.
 * GET /v1/academy/discussions/{threadID}
 */
export async function getDiscussionThread(
  threadId: string,
  params?: { limit?: number; offset?: number },
): Promise<DiscussionDetailSuccess> {
  return apiClient<DiscussionDetailSuccess>(
    `/v1/academy/discussions/${threadId}`,
    {
      method: "GET",
      searchParams: params,
    },
  );
}

/**
 * Add a reply to a discussion thread.
 * POST /v1/academy/discussions/{threadID}/replies
 */
export async function createDiscussionReply(
  threadId: string,
  input: DiscussionReplyRequest,
): Promise<DiscussionReplySuccess> {
  return apiClient<DiscussionReplySuccess>(
    `/v1/academy/discussions/${threadId}/replies`,
    {
      method: "POST",
      body: input,
    },
  );
}

/**
 * Mark a discussion thread as resolved.
 * POST /v1/academy/discussions/{threadID}/resolve
 */
export async function resolveDiscussionThread(
  threadId: string,
  input: ResolveDiscussionRequest,
): Promise<DiscussionThreadSuccess> {
  return apiClient<DiscussionThreadSuccess>(
    `/v1/academy/discussions/${threadId}/resolve`,
    {
      method: "POST",
      body: input,
    },
  );
}

/**
 * Set a reaction on a thread or reply.
 * PUT /v1/academy/discussion-entities/{entityType}/{entityID}/reactions/{reactionType}
 */
export async function setDiscussionReaction(
  entityType: "thread" | "reply",
  entityId: string,
  reactionType: "like" | "helpful" | "insightful" | "celebrate",
): Promise<DiscussionReactionMutationSuccess> {
  return apiClient<DiscussionReactionMutationSuccess>(
    `/v1/academy/discussion-entities/${entityType}/${entityId}/reactions/${reactionType}`,
    {
      method: "PUT",
    },
  );
}

/**
 * Remove a reaction on a thread or reply.
 * DELETE /v1/academy/discussion-entities/{entityType}/{entityID}/reactions/{reactionType}
 */
export async function removeDiscussionReaction(
  entityType: "thread" | "reply",
  entityId: string,
  reactionType: "like" | "helpful" | "insightful" | "celebrate",
): Promise<DiscussionReactionRemovalSuccess> {
  return apiClient<DiscussionReactionRemovalSuccess>(
    `/v1/academy/discussion-entities/${entityType}/${entityId}/reactions/${reactionType}`,
    {
      method: "DELETE",
    },
  );
}

/**
 * List the learner's unexpired notification history.
 * GET /v1/academy/notifications
 */
export async function listNotifications(params?: {
  limit?: number;
  offset?: number;
}): Promise<NotificationListSuccess> {
  return apiClient<NotificationListSuccess>("/v1/academy/notifications", {
    method: "GET",
    searchParams: params,
  });
}

/**
 * Get count of unread notifications for the caller.
 * GET /v1/academy/notifications/unread-count
 */
export async function getNotificationUnreadCount(): Promise<NotificationUnreadCountSuccess> {
  return apiClient<NotificationUnreadCountSuccess>(
    "/v1/academy/notifications/unread-count",
    {
      method: "GET",
    },
  );
}

/**
 * Mark a single notification as read.
 * PUT /v1/academy/notifications/{notificationID}/read
 */
export async function markNotificationRead(
  notificationId: string,
): Promise<NotificationSuccess> {
  return apiClient<NotificationSuccess>(
    `/v1/academy/notifications/${notificationId}/read`,
    {
      method: "PUT",
    },
  );
}

/**
 * Mark all unexpired notifications as read.
 * PUT /v1/academy/notifications/read-all
 */
export async function markAllNotificationsRead(): Promise<NotificationReadAllSuccess> {
  return apiClient<NotificationReadAllSuccess>(
    "/v1/academy/notifications/read-all",
    {
      method: "PUT",
    },
  );
}

/**
 * Initialize a new draft curriculum version for a course.
 * POST /v1/academy/courses/{courseID}/curricula
 */
export async function createCurriculum(
  courseId: string,
  data?: CreateCurriculumRequest,
): Promise<CurriculumSuccess> {
  return apiClient<CurriculumSuccess>(
    `/v1/academy/courses/${courseId}/curricula`,
    {
      method: "POST",
      body: data || {},
    },
  );
}

/**
 * Read curriculum content (weeks and materials) by version ID.
 * GET /v1/academy/curricula/{versionID}/content
 */
export async function getCurriculumContent(
  versionId: string,
): Promise<CurriculumContentSuccess> {
  return apiClient<CurriculumContentSuccess>(
    `/v1/academy/curricula/${versionId}/content`,
    {
      method: "GET",
    },
  );
}

/**
 * Replace curriculum content (weeks and learning materials).
 * PUT /v1/academy/curricula/{versionID}/content
 */
export async function replaceCurriculumContent(
  versionId: string,
  data: ReplaceCurriculumContentRequest,
): Promise<CurriculumContentSuccess> {
  return apiClient<CurriculumContentSuccess>(
    `/v1/academy/curricula/${versionId}/content`,
    {
      method: "PUT",
      body: data,
    },
  );
}

/**
 * Submit curriculum version for administrative review.
 * POST /v1/academy/curricula/{versionID}/submit
 */
export async function submitCurriculum(
  versionId: string,
): Promise<CurriculumSuccess> {
  return apiClient<CurriculumSuccess>(
    `/v1/academy/curricula/${versionId}/submit`,
    {
      method: "POST",
    },
  );
}

/**
 * Schedule a new class session against a published curriculum week.
 * POST /v1/academy/courses/{courseID}/sessions
 */
export async function createClassSession(
  courseId: string,
  data: CreateClassSessionRequest,
): Promise<{ data: ClassSession }> {
  return apiClient<{ data: ClassSession }>(
    `/v1/academy/courses/${courseId}/sessions`,
    {
      method: "POST",
      body: data,
    },
  );
}

/**
 * Reschedule an upcoming class session before it starts.
 * POST /v1/academy/sessions/{sessionID}/reschedule
 */
export async function rescheduleClassSession(
  sessionId: string,
  data: RescheduleClassSessionRequest,
): Promise<{ data: ClassSession }> {
  return apiClient<{ data: ClassSession }>(
    `/v1/academy/sessions/${sessionId}/reschedule`,
    {
      method: "POST",
      body: data,
    },
  );
}

/**
 * Cancel an upcoming class session.
 * POST /v1/academy/sessions/{sessionID}/cancel
 */
export async function cancelClassSession(
  sessionId: string,
  data: CancelClassSessionRequest,
): Promise<{ data: ClassSession }> {
  return apiClient<{ data: ClassSession }>(
    `/v1/academy/sessions/${sessionId}/cancel`,
    {
      method: "POST",
      body: data,
    },
  );
}

/**
 * Publish an archived or live session recording.
 * POST /v1/academy/sessions/{sessionID}/recordings
 */
export async function publishSessionRecording(
  sessionId: string,
  data: PublishSessionRecordingRequest,
): Promise<{ data: SessionRecording }> {
  return apiClient<{ data: SessionRecording }>(
    `/v1/academy/sessions/${sessionId}/recordings`,
    {
      method: "POST",
      body: data,
    },
  );
}

/**
 * Read the live attendance roster for an authorized course manager.
 * GET /v1/academy/sessions/{sessionID}/attendance
 */
export async function listClassSessionAttendance(
  sessionId: string,
): Promise<AttendanceRosterSuccess> {
  return apiClient<AttendanceRosterSuccess>(
    `/v1/academy/sessions/${sessionId}/attendance`,
    {
      method: "GET",
    },
  );
}

/**
 * Create an assignment against an exact curriculum week.
 * POST /v1/academy/courses/{courseID}/weeks/{weekID}/assignments
 */
export async function createAssignment(
  courseId: string,
  weekId: string,
  data: AssignmentDraftRequest,
): Promise<{ data: Assignment }> {
  return apiClient<{ data: Assignment }>(
    `/v1/academy/courses/${courseId}/weeks/${weekId}/assignments`,
    {
      method: "POST",
      body: data,
    },
  );
}

/**
 * Update an unopened assignment before submissions open.
 * PUT /v1/academy/assignments/{assignmentID}
 */
export async function updateAssignment(
  assignmentId: string,
  data: UpdateAssignmentRequest,
): Promise<{ data: Assignment }> {
  return apiClient<{ data: Assignment }>(
    `/v1/academy/assignments/${assignmentId}`,
    {
      method: "PUT",
      body: data,
    },
  );
}

/**
 * List learner submissions for an assignment.
 * GET /v1/academy/assignments/{assignmentID}/submissions
 */
export async function listAssignmentSubmissions(
  assignmentId: string,
  params?: { limit?: number; offset?: number },
): Promise<AssignmentSubmissionListSuccess> {
  return apiClient<AssignmentSubmissionListSuccess>(
    `/v1/academy/assignments/${assignmentId}/submissions`,
    {
      method: "GET",
      searchParams: params,
    },
  );
}

/**
 * Grade a student assignment submission.
 * POST /v1/academy/assignment-submissions/{submissionID}/grades
 */
export async function gradeAssignmentSubmission(
  submissionId: string,
  data: GradeAssignmentRequest,
): Promise<AssignmentGradeSuccess> {
  return apiClient<AssignmentGradeSuccess>(
    `/v1/academy/assignment-submissions/${submissionId}/grades`,
    {
      method: "POST",
      body: data,
    },
  );
}

/**
 * List learner exploit submissions for a Break-It Lab.
 * GET /v1/academy/labs/{labID}/submissions
 */
export async function listLabSubmissions(
  labId: string,
  params?: { limit?: number; offset?: number },
): Promise<LabSubmissionListSuccess> {
  return apiClient<LabSubmissionListSuccess>(
    `/v1/academy/labs/${labId}/submissions`,
    {
      method: "GET",
      searchParams: params,
    },
  );
}

/**
 * Review a learner's submitted lab fix.
 * POST /v1/academy/lab-submissions/{submissionID}/reviews
 */
export async function reviewLabSubmission(
  submissionId: string,
  data: ReviewLabRequest,
): Promise<LabReviewSuccess> {
  return apiClient<LabReviewSuccess>(
    `/v1/academy/lab-submissions/${submissionId}/reviews`,
    {
      method: "POST",
      body: data,
    },
  );
}

/**
 * Select the official winning exploit submission for a lab.
 * POST /v1/academy/lab-submissions/{submissionID}/winner
 */
export async function selectLabWinner(
  submissionId: string,
  data: SelectLabWinnerRequest,
): Promise<LabWinnerSuccess> {
  return apiClient<LabWinnerSuccess>(
    `/v1/academy/lab-submissions/${submissionId}/winner`,
    {
      method: "POST",
      body: data,
    },
  );
}

// Public discovery and learner account endpoints use the generated contract.
export const listPublicLabs = (params?: { limit?: number; offset?: number }) =>
  apiClient<components["schemas"]["PublicLabListSuccess"]>("/v1/academy/labs", {
    searchParams: params,
  });
export const getPublicLab = (id: string) =>
  apiClient<components["schemas"]["PublicLabDetailSuccess"]>(
    `/v1/academy/labs/${encodeURIComponent(id)}`,
  );
export const listPublicAlumni = (params?: {
  limit?: number;
  offset?: number;
}) =>
  apiClient<components["schemas"]["AlumniListSuccess"]>("/v1/academy/alumni", {
    searchParams: params,
  });
export const getPublicAlumni = (slug: string) =>
  apiClient<components["schemas"]["AlumniSuccess"]>(
    `/v1/academy/alumni/${encodeURIComponent(slug)}`,
  );
export const getNotificationPreferences = () =>
  apiClient<components["schemas"]["NotificationPreferencesSuccess"]>(
    "/v1/academy/notification-preferences",
  );
export const replaceNotificationPreferences = (
  body: components["schemas"]["ReplaceNotificationPreferencesRequest"],
) =>
  apiClient<components["schemas"]["NotificationPreferencesSuccess"]>(
    "/v1/academy/notification-preferences",
    { method: "PUT", body },
  );
export const getMyCapstone = (id: string) =>
  apiClient<components["schemas"]["CapstoneSuccess"]>(
    `/v1/academy/enrollments/${id}/capstone`,
  );
export const saveCapstoneDraft = (
  id: string,
  body: components["schemas"]["SaveCapstoneRequest"],
) =>
  apiClient<components["schemas"]["CapstoneSuccess"]>(
    `/v1/academy/enrollments/${id}/capstone`,
    { method: "PUT", body },
  );
export const submitCapstoneRevision = (
  id: string,
  body: components["schemas"]["CapstoneMutationRequest"],
) =>
  apiClient<components["schemas"]["CapstoneSuccess"]>(
    `/v1/academy/enrollments/${id}/capstone/submit`,
    { method: "POST", body },
  );

export const createLab = (
  courseId: string,
  body: components["schemas"]["LabDraftRequest"],
) =>
  apiClient<LabSuccess>(`/v1/academy/courses/${courseId}/labs`, {
    method: "POST",
    body,
  });
export const updateLab = (
  id: string,
  body: components["schemas"]["UpdateLabRequest"],
) => apiClient<LabSuccess>(`/v1/academy/labs/${id}`, { method: "PUT", body });
export const publishLab = (id: string) =>
  apiClient<LabSuccess>(`/v1/academy/labs/${id}/publish`, { method: "POST" });
export const archiveLab = (id: string) =>
  apiClient<LabSuccess>(`/v1/academy/labs/${id}/archive`, { method: "POST" });
export const getTeachingCourseReport = (id: string) =>
  apiClient<components["schemas"]["CourseAdministrationReportSuccess"]>(
    `/v1/admin/academy/reports/courses/${id}`,
  );
export const listTeachingLearnerReports = (
  id: string,
  params?: { limit?: number; offset?: number },
) =>
  apiClient<components["schemas"]["EnrollmentAdministrationReportListSuccess"]>(
    `/v1/admin/academy/reports/courses/${id}/enrollments`,
    { searchParams: params },
  );

export async function listTeachingCohorts(params?: {
  limit?: number;
  offset?: number;
}): Promise<CohortListSuccess> {
  return apiClient<CohortListSuccess>("/v1/academy/teaching/cohorts", {
    method: "GET",
    searchParams: params,
  });
}
export async function listTeachingCourses(
  cohortId: string,
  params?: { limit?: number; offset?: number },
): Promise<CourseListSuccess> {
  return apiClient<CourseListSuccess>(
    `/v1/academy/teaching/cohorts/${cohortId}/courses`,
    { method: "GET", searchParams: params },
  );
}

export async function listCourseCurricula(
  courseId: string,
  params?: { limit?: number; offset?: number },
): Promise<components["schemas"]["CurriculumListSuccess"]> {
  return apiClient<components["schemas"]["CurriculumListSuccess"]>(
    `/v1/academy/courses/${courseId}/curricula`,
    { method: "GET", searchParams: params },
  );
}

export type AssignmentFile = components["schemas"]["AssignmentFile"];
export type AssignmentFileInput = components["schemas"]["AssignmentFileInput"];
export async function uploadAssignmentFile(
  assignmentId: string,
  file: File,
  signal?: AbortSignal,
) {
  const body = new FormData();
  body.append("file", file);
  return apiClient<components["schemas"]["AssignmentUploadSuccess"]>(
    `/v1/academy/assignments/${encodeURIComponent(assignmentId)}/files`,
    { method: "POST", body, signal },
  );
}
export async function readAssignmentFile(
  submissionId: string,
  fileId: string,
  signal?: AbortSignal,
) {
  return apiClient<Blob>(
    `/v1/academy/assignment-submissions/${encodeURIComponent(submissionId)}/files/${encodeURIComponent(fileId)}`,
    {
      responseType: "blob",
      signal,
      headers: { Accept: "application/octet-stream" },
    },
  );
}

/** Private, exact-version review history, newest decisions first. */
export async function listCurriculumVersionReviews(
  versionId: string,
  params?: { limit?: number; offset?: number },
): Promise<components["schemas"]["CurriculumReviewListSuccess"]> {
  return apiClient<components["schemas"]["CurriculumReviewListSuccess"]>(
    `/v1/academy/curricula/${encodeURIComponent(versionId)}/reviews`,
    { method: "GET", searchParams: params },
  );
}

export function checkApplicationPayment(
  applicationId: string,
): Promise<components["schemas"]["ApplicationPaymentCheckSuccess"]> {
  return apiClient<components["schemas"]["ApplicationPaymentCheckSuccess"]>(
    `/v1/academy/applications/${encodeURIComponent(applicationId)}/payment-check`,
    { method: "POST" },
  );
}

export function resolveApplicationPaymentReturn(
  reference: string,
): Promise<components["schemas"]["ApplicationPaymentReturnSuccess"]> {
  return apiClient<components["schemas"]["ApplicationPaymentReturnSuccess"]>(
    "/v1/academy/applications/payment-return",
    { searchParams: { reference } },
  );
}

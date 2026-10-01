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
export type LabSubmissionReview =
  components["schemas"]["LabSubmissionReview"];
export type EnrollmentBilling = components["schemas"]["EnrollmentBilling"];
export type EnrollmentBillingSuccess =
  components["schemas"]["EnrollmentBillingSuccess"];
export type EnrollmentInstallmentPlan =
  components["schemas"]["EnrollmentInstallmentPlan"];
export type EnrollmentInstallment =
  components["schemas"]["EnrollmentInstallment"];
export type BillingReceipt = components["schemas"]["BillingReceipt"];

import { clearCsrfToken } from "@/lib/auth/csrf";

/**
 * List cohorts currently accepting applications.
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
  cohortIdentifier: string
): Promise<Cohort | null> {
  const result = await listOpenCohorts({ limit: 50 });
  const cohort = result.data.find(
    (c) => c.id === cohortIdentifier || c.code === cohortIdentifier
  );
  return cohort || null;
}

/**
 * List published, positively priced courses in an open cohort.
 * GET /v1/academy/cohorts/{cohortID}/courses
 */
export async function listOpenCohortCourses(
  cohortID: string
): Promise<CourseListSuccess> {
  return apiClient<CourseListSuccess>(`/v1/academy/cohorts/${cohortID}/courses`, {
    method: "GET",
  });
}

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
export async function confirmApplicationAccess(
  token: string
): Promise<ApplicantSessionSuccess> {
  return apiClient<ApplicantSessionSuccess>(
    "/v1/academy/application-access/confirm",
    { method: "POST", body: { token } }
  );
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
  courseId: string
): Promise<ApplicationProgressSuccess> {
  return apiClient<ApplicationProgressSuccess>("/v1/academy/applications/start", {
    method: "POST",
    body: { cohortId, courseId },
  });
}

/**
 * Retrieve current applicant draft/progress for a course.
 * GET /v1/academy/applications/progress
 */
export async function getApplicationProgress(
  courseId: string
): Promise<ApplicationProgressSuccess> {
  return apiClient<ApplicationProgressSuccess>(
    "/v1/academy/applications/progress",
    {
      method: "GET",
      searchParams: { courseId },
    }
  );
}

/**
 * Replace the authenticated applicant's saved form snapshot (autosave).
 * PUT /v1/academy/applications/{applicationID}/draft
 */
export async function saveApplicationDraft(
  applicationId: string,
  profile: ApplicationProfileInput
): Promise<ApplicationProgressSuccess> {
  return apiClient<ApplicationProgressSuccess>(
    `/v1/academy/applications/${applicationId}/draft`,
    {
      method: "PUT",
      body: profile,
    }
  );
}

/**
 * Validate complete form and hold a seat reservation.
 * POST /v1/academy/applications/{applicationID}/submit
 */
export async function submitApplicationForPayment(
  applicationId: string,
  paymentPlan: "full" | "installments" = "full"
): Promise<ApplicationSubmissionSuccess> {
  return apiClient<ApplicationSubmissionSuccess>(
    `/v1/academy/applications/${applicationId}/submit`,
    {
      method: "POST",
      body: { paymentPlan },
    }
  );
}

/**
 * Renew an expired seat reservation for an application.
 * POST /v1/academy/applications/{applicationID}/renew
 */
export async function renewApplicationReservation(
  applicationId: string
): Promise<ApplicationSubmissionSuccess> {
  return apiClient<ApplicationSubmissionSuccess>(
    `/v1/academy/applications/${applicationId}/renew`,
    {
      method: "POST",
    }
  );
}

/**
 * Initialize or resume a server-priced Paystack checkout.
 * POST /v1/academy/applications/{applicationID}/checkout
 */
export async function initializeEnrollmentCheckout(
  applicationId: string
): Promise<CheckoutSuccess> {
  return apiClient<CheckoutSuccess>(
    `/v1/academy/applications/${applicationId}/checkout`,
    {
      method: "POST",
    }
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
  courseId: string
): Promise<CurriculumContentSuccess> {
  return apiClient<CurriculumContentSuccess>(
    `/v1/academy/courses/${courseId}/curriculum`,
    {
      method: "GET",
    }
  );
}

/**
 * List class sessions for an enrolled course.
 * GET /v1/academy/courses/{courseID}/sessions
 */
export async function listCourseClassSessions(
  courseId: string,
  params?: { limit?: number; offset?: number }
): Promise<ClassSessionListSuccess> {
  return apiClient<ClassSessionListSuccess>(
    `/v1/academy/courses/${courseId}/sessions`,
    {
      method: "GET",
      searchParams: params,
    }
  );
}

/**
 * Read one class session and its published recordings.
 * GET /v1/academy/sessions/{sessionID}
 */
export async function getClassSession(
  sessionId: string
): Promise<components["schemas"]["ClassSessionSuccess"]> {
  return apiClient<components["schemas"]["ClassSessionSuccess"]>(
    `/v1/academy/sessions/${sessionId}`,
    {
      method: "GET",
    }
  );
}

/**
 * Join a live class session, record learner attendance, and obtain the secure meeting URL.
 * POST /v1/academy/sessions/{sessionID}/join
 */
export async function joinClassSession(
  sessionId: string
): Promise<JoinClassSessionSuccess> {
  return apiClient<JoinClassSessionSuccess>(
    `/v1/academy/sessions/${sessionId}/join`,
    {
      method: "POST",
    }
  );
}

/**
 * Retrieve the authenticated learner's attendance history for a course.
 * GET /v1/academy/courses/{courseID}/attendance/me
 */
export async function getMyAttendanceHistory(
  courseId: string,
  params?: { limit?: number; offset?: number }
): Promise<AttendanceHistorySuccess> {
  return apiClient<AttendanceHistorySuccess>(
    `/v1/academy/courses/${courseId}/attendance/me`,
    {
      method: "GET",
      searchParams: params,
    }
  );
}

/**
 * List assignments for an enrolled course.
 * GET /v1/academy/courses/{courseID}/assignments
 */
export async function listCourseAssignments(
  courseId: string,
  params?: { limit?: number; offset?: number }
): Promise<AssignmentListSuccess> {
  return apiClient<AssignmentListSuccess>(
    `/v1/academy/courses/${courseId}/assignments`,
    {
      method: "GET",
      searchParams: params,
    }
  );
}

/**
 * Get details for a single assignment.
 * GET /v1/academy/assignments/{assignmentID}
 */
export async function getAssignment(
  assignmentId: string
): Promise<components["schemas"]["AssignmentSuccess"]> {
  return apiClient<components["schemas"]["AssignmentSuccess"]>(
    `/v1/academy/assignments/${assignmentId}`,
    {
      method: "GET",
    }
  );
}

/**
 * Retrieve the authenticated learner's submission and grading for an assignment.
 * GET /v1/academy/assignments/{assignmentID}/submissions/me
 */
export async function getMyAssignmentSubmission(
  assignmentId: string
): Promise<AssignmentSubmissionSuccess> {
  return apiClient<AssignmentSubmissionSuccess>(
    `/v1/academy/assignments/${assignmentId}/submissions/me`,
    {
      method: "GET",
    }
  );
}

/**
 * Submit or append a revision to an assignment.
 * POST /v1/academy/assignments/{assignmentID}/submissions
 */
export async function submitAssignment(
  assignmentId: string,
  input: SubmitAssignmentRequest
): Promise<AssignmentSubmissionSuccess> {
  return apiClient<AssignmentSubmissionSuccess>(
    `/v1/academy/assignments/${assignmentId}/submissions`,
    {
      method: "POST",
      body: input,
    }
  );
}

/**
 * List Break-It Labs for an enrolled course.
 * GET /v1/academy/courses/{courseID}/labs
 */
export async function listCourseLabs(
  courseId: string,
  params?: { limit?: number; offset?: number }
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
  labId: string
): Promise<LabSubmissionSuccess> {
  return apiClient<LabSubmissionSuccess>(
    `/v1/academy/labs/${labId}/submissions/me`,
    {
      method: "GET",
    }
  );
}

/**
 * Submit or revise a proposed solution fix for a Break-It Lab challenge.
 * POST /v1/academy/labs/{labID}/submissions
 */
export async function submitLabFix(
  labId: string,
  input: SubmitLabRequest
): Promise<LabSubmissionSuccess> {
  return apiClient<LabSubmissionSuccess>(
    `/v1/academy/labs/${labId}/submissions`,
    {
      method: "POST",
      body: input,
    }
  );
}

/**
 * Retrieve tuition breakdown, payment status, installment schedule, and receipts for an enrollment.
 * GET /v1/academy/enrollments/{enrollmentID}/billing
 */
export async function getEnrollmentBilling(
  enrollmentId: string
): Promise<EnrollmentBillingSuccess> {
  return apiClient<EnrollmentBillingSuccess>(
    `/v1/academy/enrollments/${enrollmentId}/billing`,
    {
      method: "GET",
    }
  );
}

/**
 * Initialize or resume checkout for the next server-priced installment.
 * POST /v1/academy/enrollments/{enrollmentID}/installment-checkout
 */
export async function initializeInstallmentCheckout(
  enrollmentId: string
): Promise<CheckoutSuccess> {
  return apiClient<CheckoutSuccess>(
    `/v1/academy/enrollments/${enrollmentId}/installment-checkout`,
    {
      method: "POST",
    }
  );
}





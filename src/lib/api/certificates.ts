import { apiClient } from "./client";
import type { components } from "./schema";

export type Certificate = components["schemas"]["GraduationCertificate"];
type CertificateSuccess = components["schemas"]["CertificateSuccess"];
export function getMyCertificate(enrollmentId: string) {
  return apiClient<CertificateSuccess>(
    `/v1/academy/enrollments/${encodeURIComponent(enrollmentId)}/certificate`,
  );
}
export function downloadCertificate(enrollmentId: string) {
  return apiClient<Blob>(
    `/v1/academy/enrollments/${encodeURIComponent(enrollmentId)}/certificate/pdf`,
    {
      responseType: "blob",
      headers: { Accept: "application/pdf" },
    },
  );
}
export function verifyCertificate(id: string) {
  return apiClient<CertificateSuccess>(
    `/v1/academy/certificates/${encodeURIComponent(id)}/verify`,
  );
}

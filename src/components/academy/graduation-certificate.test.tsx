import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { GraduationCertificate } from "./graduation-certificate";
import { CertificateVerification } from "./certificate-verification";
import * as api from "@/lib/api/certificates";
import { KybernApiError } from "@/lib/errors";
vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({ user: { id: "learner-1" }, isAuthenticated: true }),
}));
vi.mock("@/lib/api/certificates", () => ({
  getMyCertificate: vi.fn(),
  downloadCertificate: vi.fn(),
  verifyCertificate: vi.fn(),
}));
const certificate = {
  id: "c1000000-0000-4000-8000-000000000001",
  graduateName: "Tomi Adeyemi",
  courseName: "Cloud Engineering",
  awardedAt: "2026-10-10T10:00:00Z",
};
const failure = (status: number) =>
  new KybernApiError({ status, code: "ACADEMY_ERROR", message: "Unavailable" });
function mount(component: React.ReactNode) {
  return render(
    <QueryClientProvider
      client={
        new QueryClient({
          defaultOptions: {
            queries: { retry: false, gcTime: 0 },
            mutations: { retry: false },
          },
        })
      }
    >
      {component}
    </QueryClientProvider>,
  );
}
beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(api.getMyCertificate).mockResolvedValue({ data: certificate });
  vi.mocked(api.verifyCertificate).mockResolvedValue({ data: certificate });
});
afterEach(cleanup);
describe("graduation certificate", () => {
  it("shows the recorded name, award date and verification link", async () => {
    mount(<GraduationCertificate enrollmentId="enrollment-1" />);
    expect(await screen.findByText("Tomi Adeyemi")).toBeInTheDocument();
    expect(screen.getByText("Awarded 10 October 2026")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Verify certificate/ }),
    ).toHaveAttribute("href", `/verify/${certificate.id}`);
    expect(api.getMyCertificate).toHaveBeenCalledWith("enrollment-1");
  });
  it("shows a pending milestone when no award exists", async () => {
    vi.mocked(api.getMyCertificate).mockRejectedValue(failure(404));
    mount(<GraduationCertificate enrollmentId="enrollment-1" />);
    expect(await screen.findByText("Your next milestone")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Download PDF" }),
    ).not.toBeInTheDocument();
  });
  it("distinguishes a failed request from an unapproved award and retries", async () => {
    vi.mocked(api.getMyCertificate).mockRejectedValueOnce(failure(503));
    mount(<GraduationCertificate enrollmentId="enrollment-1" />);
    expect(
      await screen.findByText("We couldn’t load your certificate."),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Tomi Adeyemi")).toBeInTheDocument();
  });
  it("keeps the award visible after a download failure", async () => {
    vi.mocked(api.downloadCertificate).mockRejectedValue(failure(503));
    mount(<GraduationCertificate enrollmentId="enrollment-1" />);
    fireEvent.click(
      await screen.findByRole("button", { name: "Download PDF" }),
    );
    expect(await screen.findByText(/The download failed/)).toBeInTheDocument();
    expect(screen.getByText("Tomi Adeyemi")).toBeInTheDocument();
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Download PDF" }),
      ).toBeEnabled(),
    );
  });
  it("verifies without a learner sign-in", async () => {
    mount(<CertificateVerification id={certificate.id} />);
    expect(
      await screen.findByText("Verified by Kybern Academy"),
    ).toBeInTheDocument();
    expect(api.verifyCertificate).toHaveBeenCalledWith(certificate.id);
  });
  it("does not claim an award is verified when the ID is unknown", async () => {
    vi.mocked(api.verifyCertificate).mockRejectedValue(failure(404));
    mount(<CertificateVerification id="unknown" />);
    expect(
      await screen.findByText("Certificate not found"),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Verified by Kybern Academy"),
    ).not.toBeInTheDocument();
  });
});

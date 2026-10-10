import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { DocumentPreview } from "./document-preview";
import { readAssignmentFile, type AssignmentFile } from "@/lib/api/academy";
vi.mock("@/lib/api/academy", () => ({ readAssignmentFile: vi.fn() }));
const file: AssignmentFile = {
  id: "file-id",
  position: 1,
  filename: "evidence.pdf",
  contentType: "application/pdf",
  sizeBytes: 8,
  sha256: "a".repeat(64),
  createdAt: "2026-10-10T00:00:00Z",
};
describe("private document preview", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: vi.fn(() => "blob:synthetic-preview"),
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: vi.fn(),
    });
  });
  it("previews PDFs locally before submission and revokes the blob when closed", async () => {
    render(
      <DocumentPreview
        local={
          new File(["%PDF-1.7"], "evidence.pdf", { type: "application/pdf" })
        }
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Preview" }));
    const preview = await screen.findByTitle("Preview of evidence.pdf");
    expect(preview).toHaveAttribute("sandbox", "allow-same-origin");
    expect(preview).toHaveAttribute("src", "blob:synthetic-preview");
    expect(readAssignmentFile).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /^Close$/ }));
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:synthetic-preview");
  });
  it("loads submitted files only on demand through the authorized endpoint", async () => {
    vi.mocked(readAssignmentFile).mockResolvedValue(
      new Blob(["%PDF-1.7"], { type: "application/pdf" }),
    );
    render(<DocumentPreview file={file} submissionId="submission-id" />);
    expect(readAssignmentFile).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Preview" }));
    await screen.findByTitle("Preview of evidence.pdf");
    expect(readAssignmentFile).toHaveBeenCalledWith(
      "submission-id",
      "file-id",
      expect.any(AbortSignal),
    );
    expect(
      screen.getByRole("link", { name: "Download document" }),
    ).toHaveAttribute("download", "evidence.pdf");
  });
  it("shows access/storage recovery and retries", async () => {
    vi.mocked(readAssignmentFile)
      .mockRejectedValueOnce(new Error("forbidden"))
      .mockResolvedValueOnce(new Blob(["%PDF-1.7"]));
    render(<DocumentPreview file={file} submissionId="submission-id" />);
    fireEvent.click(screen.getByRole("button", { name: "Preview" }));
    await screen.findByRole("alert");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await screen.findByTitle("Preview of evidence.pdf");
    expect(readAssignmentFile).toHaveBeenCalledTimes(2);
  });
  it("offers DOCX download without sending the file to an external viewer", async () => {
    const docx = {
      ...file,
      filename: "report.docx",
      contentType:
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    };
    vi.mocked(readAssignmentFile).mockResolvedValue(
      new Blob(["synthetic archive"]),
    );
    const view = render(
      <DocumentPreview file={docx} submissionId="submission-id" />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Preview" }));
    expect(
      await screen.findByText(/This format is available as a download/),
    ).toBeInTheDocument();
    expect(view.container.querySelector("iframe")).toBeNull();
    view.unmount();
    await waitFor(() => expect(URL.revokeObjectURL).toHaveBeenCalled());
  });
});

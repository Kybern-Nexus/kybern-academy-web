import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AttachmentComposer } from "./attachment-composer";
import { uploadAssignmentFile } from "@/lib/api/academy";
vi.mock("@/lib/api/academy", () => ({ uploadAssignmentFile: vi.fn() }));
vi.mock("./document-preview", () => ({
  DocumentPreview: ({ local }: { local: File }) => <p>{local.name}</p>,
}));
const receipt = {
  objectKey: "assignments/synthetic/assignment/object",
  filename: "evidence.pdf",
  contentType: "application/pdf",
  sizeBytes: 8,
  sha256: "a".repeat(64),
};
function choose(
  file = new File(["%PDF-1.7"], "evidence.pdf", { type: "application/pdf" }),
) {
  fireEvent.change(screen.getByLabelText("Choose supporting documents"), {
    target: { files: [file] },
  });
}
describe("assignment documents", () => {
  beforeEach(() => vi.clearAllMocks());
  it("previews a selected document and forwards the authoritative upload receipt", async () => {
    const onChange = vi.fn();
    vi.mocked(uploadAssignmentFile).mockResolvedValue({ data: receipt });
    render(
      <AttachmentComposer
        assignmentId="assignment"
        maximumFiles={2}
        disabled={false}
        onChange={onChange}
      />,
    );
    choose();
    expect(screen.getByText("evidence.pdf")).toBeInTheDocument();
    await screen.findByText("Uploaded · ready to submit");
    expect(uploadAssignmentFile).toHaveBeenCalledWith(
      "assignment",
      expect.any(File),
      expect.any(AbortSignal),
    );
    expect(onChange).toHaveBeenLastCalledWith({
      files: [receipt],
      blocked: false,
    });
    fireEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(onChange).toHaveBeenLastCalledWith({ files: [], blocked: false });
  });
  it("blocks submission until upload completes", async () => {
    let resolve!: (value: { data: typeof receipt }) => void;
    vi.mocked(uploadAssignmentFile).mockImplementation(
      () =>
        new Promise((done) => {
          resolve = done;
        }),
    );
    const onChange = vi.fn();
    render(
      <AttachmentComposer
        assignmentId="assignment"
        maximumFiles={2}
        disabled={false}
        onChange={onChange}
      />,
    );
    choose();
    expect(screen.getByText("Uploading…")).toBeInTheDocument();
    expect(onChange).toHaveBeenLastCalledWith({ files: [], blocked: true });
    resolve({ data: receipt });
    await screen.findByText("Uploaded · ready to submit");
  });
  it("retains the document for explicit retry after a failed upload", async () => {
    vi.mocked(uploadAssignmentFile)
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({ data: receipt });
    const onChange = vi.fn();
    render(
      <AttachmentComposer
        assignmentId="assignment"
        maximumFiles={2}
        disabled={false}
        onChange={onChange}
      />,
    );
    choose();
    await screen.findByRole("alert");
    expect(onChange).toHaveBeenLastCalledWith({ files: [], blocked: true });
    fireEvent.click(screen.getByRole("button", { name: "Retry upload" }));
    await screen.findByText("Uploaded · ready to submit");
    expect(uploadAssignmentFile).toHaveBeenCalledTimes(2);
  });
  it("rejects empty, unsupported and excessive files before upload", () => {
    render(
      <AttachmentComposer
        assignmentId="assignment"
        maximumFiles={1}
        disabled={false}
        onChange={vi.fn()}
      />,
    );
    choose(new File([], "empty.pdf"));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "between 1 byte and 50 MiB",
    );
    choose(new File(["<svg/>"], "active.svg"));
    expect(screen.getByRole("alert")).toHaveTextContent("Choose a PDF");
    const input = screen.getByLabelText("Choose supporting documents");
    fireEvent.change(input, {
      target: { files: [new File(["a"], "a.txt"), new File(["b"], "b.txt")] },
    });
    expect(screen.getByRole("alert")).toHaveTextContent("no more than 1");
    expect(uploadAssignmentFile).not.toHaveBeenCalled();
  });
  it("aborts an upload when removed and ignores its late result", async () => {
    let signal: AbortSignal | undefined;
    let resolve!: (value: { data: typeof receipt }) => void;
    vi.mocked(uploadAssignmentFile).mockImplementation((_id, _file, s) => {
      signal = s;
      return new Promise((done) => {
        resolve = done;
      });
    });
    const onChange = vi.fn();
    render(
      <AttachmentComposer
        assignmentId="assignment"
        maximumFiles={1}
        disabled={false}
        onChange={onChange}
      />,
    );
    choose();
    fireEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(signal?.aborted).toBe(true);
    resolve({ data: receipt });
    await waitFor(() =>
      expect(onChange).toHaveBeenLastCalledWith({ files: [], blocked: false }),
    );
  });
});

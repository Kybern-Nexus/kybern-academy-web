import { afterEach, describe, expect, it, vi } from "vitest";
import { readAssignmentFile, uploadAssignmentFile } from "./academy";
import { clearCsrfToken, setCsrfToken } from "@/lib/auth/csrf";
describe("private assignment media transport", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    clearCsrfToken();
  });
  it("sends multipart bytes with session credentials and CSRF, leaving the boundary to the browser", async () => {
    setCsrfToken("synthetic-csrf");
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ data: { filename: "evidence.pdf" } }), {
          status: 201,
        }),
      );
    vi.stubGlobal("fetch", fetchMock);
    await uploadAssignmentFile(
      "assignment/id",
      new File(["%PDF-1.7"], "evidence.pdf"),
    );
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toContain("assignment%2Fid/files");
    expect(options.credentials).toBe("include");
    expect(options.body).toBeInstanceOf(FormData);
    expect(options.headers["X-CSRF-Token"]).toBe("synthetic-csrf");
    expect(options.headers["Content-Type"]).toBeUndefined();
    expect(options.body.get("file").name).toBe("evidence.pdf");
  });
  it("reads private bytes without JSON decoding or browser storage", async () => {
    const response = new Response("%PDF-1.7", {
      status: 200,
      headers: { "Content-Type": "application/pdf" },
    });
    const fetchMock = vi.fn().mockResolvedValue(response);
    vi.stubGlobal("fetch", fetchMock);
    const blob = await readAssignmentFile("submission/id", "file/id");
    expect(await blob.text()).toBe("%PDF-1.7");
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toContain("submission%2Fid/files/file%2Fid");
    expect(options.credentials).toBe("include");
    expect(options.method).toBe("GET");
  });
  it("keeps normalized authorization failures for private reads", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(
            JSON.stringify({
              error: { code: "ACADEMY_FORBIDDEN", message: "Access denied." },
            }),
            { status: 403 },
          ),
        ),
    );
    await expect(
      readAssignmentFile("submission", "file"),
    ).rejects.toMatchObject({ status: 403 });
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { RecordingPlayer, drivePreviewUrl } from "./recording-player";

afterEach(() => vi.restoreAllMocks());
describe("Recording playback", () => {
  it("embeds Drive previews inside the portal and delegates fullscreen", async () => {
    const fullscreen = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(HTMLElement.prototype, "requestFullscreen", {
      configurable: true,
      value: fullscreen,
    });
    render(
      <RecordingPlayer
        title="QA replay"
        url="https://drive.google.com/file/d/qa-video/view?resourcekey=key"
      />,
    );
    const frame = screen.getByTitle("QA replay — video player");
    expect(frame).toHaveAttribute(
      "src",
      "https://drive.google.com/file/d/qa-video/preview?resourcekey=key",
    );
    expect(frame).toHaveAttribute("allowfullscreen");
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Fullscreen" }));
    await waitFor(() => expect(fullscreen).toHaveBeenCalledOnce());
    delete (HTMLElement.prototype as unknown as { requestFullscreen?: unknown })
      .requestFullscreen;
  });
  it("uses inline native playback for direct media URLs including query strings", () => {
    render(
      <RecordingPlayer
        title="Direct replay"
        url="https://media.example.test/replay.mp4?signature=abc"
      />,
    );
    expect(
      screen.getByLabelText("Direct replay — video player"),
    ).toHaveAttribute("controls");
    expect(
      screen.getByLabelText("Direct replay — video player"),
    ).toHaveAttribute("playsinline");
  });
  it("does not treat unrelated hosts or credential URLs as Drive embeds", () => {
    expect(
      drivePreviewUrl("https://drive.google.com.example.test/file/d/id/view"),
    ).toBeNull();
    expect(
      drivePreviewUrl("https://user:pass@drive.google.com/file/d/id/view"),
    ).toBeNull();
    expect(drivePreviewUrl("javascript:alert(1)")).toBeNull();
  });
});

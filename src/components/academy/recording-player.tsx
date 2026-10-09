"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize } from "lucide-react";

export function drivePreviewUrl(value: string): string | null {
  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      url.hostname !== "drive.google.com" ||
      url.username ||
      url.password
    )
      return null;
    const id = url.pathname.match(
      /^\/file\/d\/([\w-]+)(?:\/(?:view|preview))?\/?$/,
    )?.[1];
    if (!id) return null;
    url.pathname = `/file/d/${id}/preview`;
    url.hash = "";
    return url.toString();
  } catch {
    return null;
  }
}

export function RecordingPlayer({
  url,
  title,
}: {
  url: string;
  title: string;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  const [fullscreen, setFullscreen] = useState(false);
  useEffect(() => {
    const changed = () =>
      setFullscreen(document.fullscreenElement === container.current);
    document.addEventListener("fullscreenchange", changed);
    return () => document.removeEventListener("fullscreenchange", changed);
  }, []);
  const embedded = drivePreviewUrl(url);
  return (
    <div
      ref={container}
      className={`flex flex-col bg-surface-inverse text-white ${fullscreen ? "h-screen w-screen" : ""}`}
    >
      <div
        className={`relative w-full bg-surface-inverse ${fullscreen ? "min-h-0 flex-1" : "aspect-video"}`}
      >
        {embedded ? (
          <iframe
            src={embedded}
            title={`${title} — video player`}
            className="h-full w-full border-0"
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <video
            controls
            playsInline
            preload="metadata"
            src={url}
            aria-label={`${title} — video player`}
            className="h-full w-full object-contain"
            onError={() =>
              setError(
                "This recording could not be played. Check its availability or use the optional original link below.",
              )
            }
          />
        )}
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-white/10 px-5 py-3">
        <p className="text-xs text-white/60">
          Watch here · use the player controls to pause or seek.
        </p>
        <button
          type="button"
          className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-white/20 px-3 text-xs font-semibold text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          onClick={async () => {
            try {
              if (document.fullscreenElement === container.current) {
                await document.exitFullscreen();
                return;
              }
              if (!container.current?.requestFullscreen)
                throw new Error("unavailable");
              await container.current.requestFullscreen();
            } catch {
              setError(
                "Fullscreen is unavailable in this browser. You can still watch the recording here.",
              );
            }
          }}
        >
          <Maximize className="h-4 w-4" />{" "}
          {fullscreen ? "Exit fullscreen" : "Fullscreen"}
        </button>
      </div>
      {error && (
        <p role="alert" className="px-5 pb-3 text-xs text-white">
          {error}
        </p>
      )}
    </div>
  );
}

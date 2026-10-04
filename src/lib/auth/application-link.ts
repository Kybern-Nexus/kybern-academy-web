let parsed = false;
let capturedToken: string | null = null;

export function getHashTokenSnapshot(): string | null {
  if (typeof window === "undefined") return null;
  if (!parsed) {
    parsed = true;
    const hashStr = window.location.hash.startsWith("#")
      ? window.location.hash.slice(1)
      : window.location.hash;
    const params = new URLSearchParams(hashStr);
    const raw = params.get("token");

    // Immediately remove hash from browser history before API interaction
    if (window.location.hash) {
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search,
      );
    }
    capturedToken = raw && raw.trim().length > 0 ? raw.trim() : null;
  }
  return capturedToken;
}

export function resetHashTokenSnapshotForTesting(): void {
  parsed = false;
  capturedToken = null;
}

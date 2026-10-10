"use client";

import { useState, useSyncExternalStore } from "react";

const initialSnapshot = { token: null as string | null, ready: false };

// Each mounted invitation screen owns its token. Nothing is persisted in browser
// storage, and the server and first hydration render share a neutral snapshot.
function createInvitationLinkStore() {
  let snapshot = initialSnapshot;
  const listeners = new Set<() => void>();
  const publish = (token: string | null) => {
    snapshot = { token, ready: true };
    listeners.forEach((listener) => listener());
  };
  const capture = () => {
    const url = new URL(window.location.href);
    const fragment = new URLSearchParams(url.hash.slice(1));
    const raw = fragment.get("token") ?? url.searchParams.get("token");
    if (fragment.has("token") || url.searchParams.has("token")) {
      fragment.delete("token");
      url.searchParams.delete("token");
      url.hash = fragment.toString();
      window.history.replaceState(
        window.history.state,
        "",
        url.pathname + url.search + url.hash,
      );
    }
    // A queued hashchange may arrive after replaceState scrubbed the link.
    // Keep the captured action until replacement or explicit success cleanup.
    if (raw !== null || !snapshot.ready) publish(raw?.trim() || null);
  };
  return {
    getSnapshot: () => snapshot,
    getServerSnapshot: () => initialSnapshot,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      if (!snapshot.ready) capture();
      window.addEventListener("hashchange", capture);
      window.addEventListener("popstate", capture);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("hashchange", capture);
        window.removeEventListener("popstate", capture);
      };
    },
    clearToken: () => publish(null),
  };
}

export function useInvitationLink() {
  const [store] = useState(createInvitationLinkStore);
  const snapshot = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot,
  );
  return { ...snapshot, clearToken: store.clearToken };
}

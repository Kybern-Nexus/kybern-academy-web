import { describe, it, expect, vi } from "vitest";
import {
  notifySessionExpired,
  subscribeToSessionExpired,
  AUTH_SESSION_EXPIRED_EVENT,
} from "./session-event";

describe("session-event", () => {
  it("notifies subscribers when notifySessionExpired is called", () => {
    const handler = vi.fn();
    const unsubscribe = subscribeToSessionExpired(handler);

    notifySessionExpired();

    expect(handler).toHaveBeenCalledTimes(1);

    unsubscribe();
    notifySessionExpired();

    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("exports the expected event name", () => {
    expect(AUTH_SESSION_EXPIRED_EVENT).toBe("kybern:session-expired");
  });
});

import { describe, expect, it } from "vitest";
import { authCacheAction } from "./auth-cache";

describe("auth cache lifecycle", () => {
  it("keeps loaded data when a token refreshes", () => {
    expect(authCacheAction("TOKEN_REFRESHED", "user-a", "user-a")).toBe("none");
  });
  it("does not reload on a focus-triggered sign-in for the same user", () => {
    expect(authCacheAction("SIGNED_IN", "user-a", "user-a")).toBe("none");
  });
  it("clears previous account data on sign out", () => {
    expect(authCacheAction("SIGNED_OUT", "user-a", null)).toBe("clear");
  });
  it("clears cached data when switching accounts", () => {
    expect(authCacheAction("SIGNED_IN", "user-a", "user-b")).toBe("clear");
  });
  it("refreshes data when account details change", () => {
    expect(authCacheAction("USER_UPDATED", "user-a", "user-a")).toBe("refresh");
  });
  it("preserves the initial session's cache", () => {
    expect(authCacheAction("INITIAL_SESSION", null, "user-a")).toBe("none");
  });
});
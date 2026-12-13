// Shareable-profile username rules. Pure helpers so validation is
// smoke-testable without a database; the User model mirrors the
// same regex for defense in depth.

export const USERNAME_REGEX = /^[a-z0-9-]{3,30}$/;

// Names that would collide with app routes or read as official.
const RESERVED_USERNAMES = new Set([
  "admin",
  "api",
  "dashboard",
  "login",
  "register",
  "profile",
  "settings",
  "companies",
  "company-packs",
  "interviewace",
  "support",
  "help",
  "u",
]);

// Returns { ok: true, username } with the normalized name, or
// { ok: false, message } explaining the rejection.
export const validateUsername = (raw) => {
  if (typeof raw !== "string") {
    return { ok: false, message: "Username is required." };
  }

  const username = raw.trim().toLowerCase();

  if (!USERNAME_REGEX.test(username)) {
    return {
      ok: false,
      message:
        "Username must be 3-30 characters: lowercase letters, numbers, and hyphens only.",
    };
  }

  if (username.startsWith("-") || username.endsWith("-")) {
    return {
      ok: false,
      message: "Username cannot start or end with a hyphen.",
    };
  }

  if (RESERVED_USERNAMES.has(username)) {
    return { ok: false, message: "That username is reserved." };
  }

  return { ok: true, username };
};

/*
 * Phase E2 cover-letter client helpers (pure, dependency-free so
 * they can be smoke-tested in node).
 */

/* Word count for the editable letter panel. */
export const countWords = (text) =>
    typeof text === "string"
        ? text.trim().split(/\s+/).filter(Boolean).length
        : 0;

/*
 * Download filename: cover-letter-<company-or-title>.txt with
 * the label sanitized to lowercase hyphenated alphanumerics
 * (path separators, spaces, and punctuation never reach the
 * filesystem). Falls back to plain cover-letter.txt when neither
 * company nor title yields anything usable.
 */
export const coverLetterFilename = (company, title) => {
    const label = [company, title]
        .map((value) =>
            typeof value === "string" ? value.trim() : ""
        )
        .find(Boolean);

    const slug = (label || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60)
        .replace(/-+$/g, "");

    return slug
        ? `cover-letter-${slug}.txt`
        : "cover-letter.txt";
};

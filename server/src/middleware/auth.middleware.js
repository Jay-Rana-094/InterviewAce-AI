import jwt from "jsonwebtoken";

/*
 * Auth middleware (Ponytail audit 2026-12-28, critical #2).
 *
 * Login/register/Google issue a 7-day JWT ({ id }, signed with
 * JWT_SECRET — see utils/generateToken.js) and the client already
 * sends it as "Authorization: Bearer <token>", but nothing ever
 * verified it: every route trusted a client-supplied userId, so
 * anyone could read/modify any user's data by passing their id.
 *
 * requireAuth verifies the token and makes it the ONLY trusted
 * source of userId:
 *   - req.userId is set from the verified token payload.
 *   - req.body.userId is overwritten with the token user, so the
 *     existing controllers that read userId from the body (and the
 *     body-or-query reads, which check body first) act on the
 *     token user no matter what the client sent. Multipart bodies
 *     are the exception — multer populates req.body after this
 *     runs — so uploadResume reads req.userId directly.
 *   - Routes with a :userId param additionally use
 *     requireOwnUserParam below.
 *   - Routes with a resource id (interview, memory, saved JD,
 *     study plan, resume filename) scope their queries by the
 *     token user in the controller.
 *
 * Ownership failures answer 404, the same as "does not exist",
 * so ids cannot be enumerated (same choice as public profile).
 */

const unauthorized = (res, message) =>
  res.status(401).json({ success: false, message });

export const requireAuth = (req, res, next) => {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return unauthorized(res, "Authentication required.");
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = String(decoded.id);
  } catch {
    return unauthorized(res, "Invalid or expired token.");
  }

  if (!req.body || typeof req.body !== "object") {
    req.body = {};
  }
  req.body.userId = req.userId;

  next();
};

/*
 * For routes shaped /:userId — the param must be the token user.
 * Controllers keep reading req.params.userId, which is now
 * guaranteed to be the authenticated user.
 */
export const requireOwnUserParam = (req, res, next) => {
  if (
    req.params.userId &&
    String(req.params.userId) !== req.userId
  ) {
    return res
      .status(404)
      .json({ success: false, message: "Not found." });
  }

  next();
};

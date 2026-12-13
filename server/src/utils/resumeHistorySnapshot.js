/*
 * Pure shaping for ResumeHistory snapshots.
 *
 * Kept dependency-free (no Mongoose import) so the upload-archive
 * behaviour can be smoke-tested without a database or installed
 * server dependencies. The controller persists the returned object
 * through the ResumeHistory model.
 */

const numberOrNull = (value) =>
    Number.isFinite(value) ? value : null;

/*
 * Returns null when the old document has no usable analysis to
 * preserve. createdAt is the old version's upload time, not the
 * archive time, so the version graph stays chronological.
 */
export const buildResumeHistorySnapshot = (resume) => {
    if (
        !resume ||
        !resume.analyzed ||
        !Number.isFinite(resume.atsScore)
    ) {
        return null;
    }

    return {
        user: resume.user,
        filename: resume.filename || "",
        originalName: resume.originalName || resume.filename || "",
        atsScore: resume.atsScore,
        skillsScore: numberOrNull(resume.skillsScore),
        keywordScore: numberOrNull(resume.keywordScore),
        formatScore: numberOrNull(resume.formatScore),
        experienceScore: numberOrNull(resume.experienceScore),
        projectsScore: numberOrNull(resume.projectsScore),
        jdMatchScore: numberOrNull(resume.jdMatchScore),
        bestFitRole: resume.bestFitRole || null,
        engine: resume.engine || "",
        createdAt:
            resume.uploadedAt || resume.createdAt || new Date(),
    };
};

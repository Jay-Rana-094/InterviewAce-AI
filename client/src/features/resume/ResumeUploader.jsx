import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import ATSDashboard from "./ATSDashboard";
import {
    BookmarkPlus,
    Building2,
    UploadCloud,
    FileText,
    RefreshCw,
    Trash2,
    CheckCircle,
    Target,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import {
    uploadResume,
    deleteResume,
    matchJobDescription,
    getResumeHistory,
    getCurrentResume,
    listSavedJDs,
    saveJD,
    deleteSavedJD,
    matchSavedJD,
} from "@/api/resume.api";

const ResumeUploader = () => {
    const { user } = useAuth();
    const userId = user?._id || user?.id;
    const [file, setFile] = useState(null);

    const [uploading, setUploading] = useState(false);

    const [uploadedResume, setUploadedResume] =
        useState(null);

    const [analysis, setAnalysis] =
        useState(null);

    /* Stored-resume restore on mount (see effect below). */
    const [loadingStored, setLoadingStored] =
        useState(false);

    const [jobDescription, setJobDescription] =
        useState("");

    const [matching, setMatching] = useState(false);

    /* Phase D persistence state. */
    const [historyData, setHistoryData] = useState(null);
    const [savedJDs, setSavedJDs] = useState([]);
    const [jdTitle, setJdTitle] = useState("");
    const [jdCompany, setJdCompany] = useState("");
    const [savingJD, setSavingJD] = useState(false);
    const [matchingSavedId, setMatchingSavedId] = useState(null);
    const [deletingSavedId, setDeletingSavedId] = useState(null);

    /*
     * History/library loads are supporting data: failures are
     * logged and leave the upload/JD-match flows untouched.
     */
    const refreshHistory = useCallback(async () => {
        if (!userId) return;

        try {
            const data = await getResumeHistory(userId);
            setHistoryData(data);
        } catch (err) {
            console.error("Could not load resume history.", err);
        }
    }, [userId]);

    useEffect(() => {
        if (!userId) return;

        let cancelled = false;

        /*
         * Restore the stored resume alongside history/library: the
         * analysis used to live only in this component's state, so
         * navigating away and back showed an empty page even though
         * the Resume document was saved. allSettled keeps a failure
         * (including the normal 404 for "no resume yet") from
         * breaking the page, and the functional setters never
         * overwrite a fresher upload that landed while loading.
         */
        setLoadingStored(true);

        Promise.allSettled([
            getResumeHistory(userId),
            listSavedJDs(userId),
            getCurrentResume(userId),
        ]).then(([historyResult, savedResult, currentResult]) => {
            if (cancelled) return;

            setLoadingStored(false);

            if (historyResult.status === "fulfilled") {
                setHistoryData(historyResult.value);
            } else {
                console.error(
                    "Could not load resume history.",
                    historyResult.reason
                );
            }

            if (savedResult.status === "fulfilled") {
                setSavedJDs(
                    Array.isArray(savedResult.value.jds)
                        ? savedResult.value.jds
                        : []
                );
            } else {
                console.error(
                    "Could not load saved JDs.",
                    savedResult.reason
                );
            }

            if (currentResult.status === "fulfilled") {
                const { resume, analysis: storedAnalysis } =
                    currentResult.value;

                if (resume) {
                    setUploadedResume(
                        (current) => current ?? resume
                    );
                }

                if (storedAnalysis) {
                    setAnalysis(
                        (current) => current ?? storedAnalysis
                    );
                }
            } else if (
                currentResult.reason?.response?.status !== 404
            ) {
                /* 404 just means no resume uploaded yet. */
                console.error(
                    "Could not load stored resume.",
                    currentResult.reason
                );
            }
        });

        return () => {
            cancelled = true;
        };
    }, [userId]);

    const handleFileChange = (e) => {
        const selected = e.target.files[0];

        if (!selected) return;

        if (
            ![
                "application/pdf",
                "application/msword",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            ].includes(selected.type)
        ) {
            toast.error("Only PDF, DOC & DOCX allowed.");
            return;
        }

        setFile(selected);
    };

    const handleUpload = async () => {
        if (!file) {
            toast.error("Select a resume first.");
            return;
        }

        try {
            setUploading(true);

            const res = await uploadResume(
                file,
                userId
            );

            setUploadedResume(res.resume);

            setAnalysis(res.analysis);

            await refreshHistory();

            toast.success("Resume analyzed successfully!");
        } catch (err) {
            console.error(err);

            toast.error("Upload failed.");
        } finally {
            setUploading(false);
        }
    };

    const handleJdMatch = async () => {
        if (!jobDescription.trim()) {
            toast.error("Paste a job description first.");
            return;
        }

        try {
            setMatching(true);

            const res = await matchJobDescription(
                userId,
                jobDescription
            );

            setUploadedResume(res.resume);

            setAnalysis(res.analysis);

            await refreshHistory();

            toast.success("Job description matched!");
        } catch (err) {
            console.error(err);

            toast.error(
                err.response?.data?.message ||
                "JD matching failed."
            );
        } finally {
            setMatching(false);
        }
    };

    const handleSaveJD = async () => {
        if (!jobDescription.trim()) {
            toast.error("Paste a job description first.");
            return;
        }

        try {
            setSavingJD(true);

            const res = await saveJD(
                userId,
                jdTitle,
                jdCompany,
                jobDescription
            );

            setSavedJDs((current) => [res.jd, ...current]);
            toast.success("Job description saved!");
        } catch (err) {
            console.error(err);
            toast.error(
                err.response?.data?.message ||
                "Could not save the job description."
            );
        } finally {
            setSavingJD(false);
        }
    };

    const loadSavedJD = (jd) => {
        setJobDescription(jd.text || "");
        setJdTitle(jd.title || "");
        setJdCompany(jd.company || "");
    };

    const handleMatchSavedJD = async (jd) => {
        try {
            setMatchingSavedId(jd._id);
            loadSavedJD(jd);

            const res = await matchSavedJD(jd._id, userId);

            setSavedJDs((current) =>
                current.map((item) =>
                    item._id === res.jd._id ? res.jd : item
                )
            );

            if (res.resume) setUploadedResume(res.resume);
            if (res.analysis) setAnalysis(res.analysis);

            await refreshHistory();
            toast.success("Saved job matched!");
        } catch (err) {
            console.error(err);
            toast.error(
                err.response?.data?.message ||
                "Saved JD matching failed."
            );
        } finally {
            setMatchingSavedId(null);
        }
    };

    const handleDeleteSavedJD = async (jd) => {
        try {
            setDeletingSavedId(jd._id);

            await deleteSavedJD(jd._id, userId);

            setSavedJDs((current) =>
                current.filter((item) => item._id !== jd._id)
            );
            toast.success("Saved job deleted.");
        } catch (err) {
            console.error(err);
            toast.error(
                err.response?.data?.message ||
                "Could not delete the saved job."
            );
        } finally {
            setDeletingSavedId(null);
        }
    };

    const removeResume = async () => {
        if (!uploadedResume) {
            setFile(null);
            return;
        }

        try {
            await deleteResume(uploadedResume.filename);

            setUploadedResume(null);

            setAnalysis(null);

            setFile(null);

            await refreshHistory();

            toast.success("Resume removed.");
        } catch {
            toast.error("Unable to remove.");
        }
    };

    return (
        <motion.div
            initial={{
                opacity: 0,
                y: 30,
            }}
            animate={{
                opacity: 1,
                y: 0,
            }}
            transition={{
                duration: 0.4,
            }}
            className="rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-xl"
        >
            <div className="mb-6 flex items-center gap-3">

                <UploadCloud
                    size={30}
                    className="text-blue-500"
                />

                <div>

                    <h2 className="text-2xl font-bold text-white">
                        Resume Upload
                    </h2>

                    <p className="text-slate-400">
                        Upload your latest resume for ATS analysis.
                    </p>

                </div>

            </div>

            <label
                htmlFor="resume"
                className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 p-10 transition hover:border-blue-500 hover:bg-slate-800"
            >
                <UploadCloud
                    size={55}
                    className="mb-4 text-blue-500"
                />

                <h3 className="text-lg font-semibold text-white">
                    Drag & Drop Resume
                </h3>

                <p className="mt-2 text-slate-400">
                    or click to browse
                </p>

                <p className="mt-4 text-sm text-slate-500">
                    PDF • DOC • DOCX
                </p>

                <input
                    id="resume"
                    type="file"
                    hidden
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                />
            </label>

            {file && (
                <motion.div
                    initial={{
                        opacity: 0,
                        y: 20,
                    }}
                    animate={{
                        opacity: 1,
                        y: 0,
                    }}
                    className="mt-6 rounded-2xl border border-slate-700 bg-slate-800 p-5"
                >
                    <div className="flex items-center justify-between">

                        <div className="flex items-center gap-4">

                            <FileText
                                className="text-blue-400"
                                size={35}
                            />

                            <div>

                                <h3 className="font-semibold text-white">
                                    {file.name}
                                </h3>

                                <p className="text-sm text-slate-400">
                                    {(file.size / 1024).toFixed(1)} KB
                                </p>

                            </div>

                        </div>

                        <button
                            onClick={removeResume}
                            className="rounded-xl bg-red-600 p-3 transition hover:bg-red-700"
                        >
                            <Trash2 className="text-white" />
                        </button>

                    </div>
                </motion.div>
            )}

            {/*
              * Stored resume restored on mount: show what is on file
              * (with the same remove action) until a new file is
              * selected to replace it.
              */}
            {!file && uploadedResume && (
                <motion.div
                    initial={{
                        opacity: 0,
                        y: 20,
                    }}
                    animate={{
                        opacity: 1,
                        y: 0,
                    }}
                    className="mt-6 rounded-2xl border border-slate-700 bg-slate-800 p-5"
                >
                    <div className="flex items-center justify-between">

                        <div className="flex items-center gap-4">

                            <FileText
                                className="text-blue-400"
                                size={35}
                            />

                            <div>

                                <h3 className="font-semibold text-white">
                                    {uploadedResume.originalName ||
                                        uploadedResume.filename}
                                </h3>

                                <p className="text-sm text-slate-400">
                                    Current resume
                                    {uploadedResume.uploadedAt
                                        ? ` • uploaded ${new Date(
                                              uploadedResume.uploadedAt
                                          ).toLocaleDateString("en-IN", {
                                              day: "numeric",
                                              month: "short",
                                              year: "numeric",
                                          })}`
                                        : ""}
                                    {" • select a new file to replace it"}
                                </p>

                            </div>

                        </div>

                        <button
                            onClick={removeResume}
                            className="rounded-xl bg-red-600 p-3 transition hover:bg-red-700"
                        >
                            <Trash2 className="text-white" />
                        </button>

                    </div>
                </motion.div>
            )}

            {loadingStored && !analysis && (
                <div className="mt-6 flex items-center justify-center gap-3 text-slate-400">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-500 border-t-transparent" />
                    Loading your saved resume...
                </div>
            )}

            <button
                onClick={handleUpload}
                disabled={uploading}
                className="mt-8 flex w-full items-center justify-center gap-3 rounded-2xl bg-blue-600 py-4 text-lg font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
                {uploading ? (
                    <>
                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        Uploading...
                    </>
                ) : file &&
                  file.name !== uploadedResume?.originalName ? (
                    <>
                        <UploadCloud />
                        Upload Resume
                    </>
                ) : uploadedResume ? (
                    <>
                        <CheckCircle />
                        {file
                            ? "Uploaded Successfully"
                            : "Current Resume Loaded"}
                    </>
                ) : (
                    <>
                        <UploadCloud />
                        Upload Resume
                    </>
                )}
            </button>
            {analysis && (
                <div className="mt-10">
                    <ATSDashboard
                        analysis={analysis}
                        historyData={historyData}
                        userId={userId}
                        bulletRewrites={
                            uploadedResume?.bulletRewrites ?? null
                        }
                        bulletRewritesSource={
                            uploadedResume?.bulletRewritesSource ?? ""
                        }
                    />
                </div>
            )}

            {analysis && (
                <motion.div
                    initial={{
                        opacity: 0,
                        y: 20,
                    }}
                    animate={{
                        opacity: 1,
                        y: 0,
                    }}
                    transition={{
                        duration: 0.4,
                    }}
                    className="mt-10 rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-xl"
                >
                    <div className="mb-6 flex items-center gap-3">

                        <Target
                            size={28}
                            className="text-violet-400"
                        />

                        <div>

                            <h2 className="text-2xl font-bold text-white">
                                Match Against a Job
                            </h2>

                            <p className="text-slate-400">
                                Paste a job description and our NLP
                                engine scores your resume against
                                exactly what it asks for.
                            </p>

                        </div>

                    </div>

                    <textarea
                        value={jobDescription}
                        onChange={(e) =>
                            setJobDescription(e.target.value)
                        }
                        rows={6}
                        placeholder="Paste the job description here..."
                        className="w-full resize-y rounded-2xl border border-slate-700 bg-slate-800 p-4 text-white placeholder-slate-500 outline-none transition focus:border-violet-500"
                    />

                    <button
                        onClick={handleJdMatch}
                        disabled={matching}
                        className="mt-6 flex w-full items-center justify-center gap-3 rounded-2xl bg-violet-600 py-4 text-lg font-semibold text-white transition hover:bg-violet-700 disabled:opacity-60"
                    >
                        {matching ? (
                            <>
                                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                Matching...
                            </>
                        ) : (
                            <>
                                <Target />
                                Match Against This Job
                            </>
                        )}
                    </button>

                    {/* Phase D saved JD library */}
                    <div className="mt-8 border-t border-slate-800 pt-8">
                        <div className="mb-5 flex items-center gap-3">
                            <BookmarkPlus
                                size={24}
                                className="text-violet-400"
                            />
                            <div>
                                <h3 className="text-xl font-bold text-white">
                                    Saved Job Library
                                </h3>
                                <p className="text-sm text-slate-400">
                                    Keep target jobs and re-match them
                                    against every new resume version.
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <input
                                type="text"
                                value={jdTitle}
                                onChange={(e) =>
                                    setJdTitle(e.target.value)
                                }
                                placeholder="Job title (optional)"
                                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white placeholder-slate-500 outline-none transition focus:border-violet-500"
                            />
                            <input
                                type="text"
                                value={jdCompany}
                                onChange={(e) =>
                                    setJdCompany(e.target.value)
                                }
                                placeholder="Company (optional)"
                                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white placeholder-slate-500 outline-none transition focus:border-violet-500"
                            />
                        </div>

                        <button
                            type="button"
                            onClick={handleSaveJD}
                            disabled={
                                savingJD || !jobDescription.trim()
                            }
                            className="mt-4 flex w-full items-center justify-center gap-3 rounded-2xl border border-violet-500/40 bg-violet-500/10 py-3.5 font-semibold text-violet-200 transition hover:bg-violet-500/20 disabled:opacity-50"
                        >
                            {savingJD ? (
                                <>
                                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-violet-200 border-t-transparent" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <BookmarkPlus size={19} />
                                    Save this JD
                                </>
                            )}
                        </button>

                        {savedJDs.length > 0 ? (
                            <div className="mt-6 space-y-3">
                                {savedJDs.map((jd) => (
                                    <div
                                        key={jd._id}
                                        onClick={() =>
                                            loadSavedJD(jd)
                                        }
                                        className="cursor-pointer rounded-2xl border border-slate-800 bg-slate-800/50 p-5 transition hover:border-violet-500/40"
                                        title="Load this JD into the box above"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-4">
                                            <div>
                                                <h4 className="font-semibold text-white">
                                                    {jd.title ||
                                                        "Untitled role"}
                                                </h4>
                                                {jd.company && (
                                                    <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-400">
                                                        <Building2
                                                            size={14}
                                                        />
                                                        {jd.company}
                                                    </p>
                                                )}
                                                {jd.lastMatchedAt && (
                                                    <p className="mt-1 text-xs text-slate-500">
                                                        Last matched{" "}
                                                        {new Date(
                                                            jd.lastMatchedAt
                                                        ).toLocaleDateString(
                                                            "en-IN",
                                                            {
                                                                day: "numeric",
                                                                month: "short",
                                                                year: "numeric",
                                                            }
                                                        )}
                                                    </p>
                                                )}
                                            </div>

                                            {jd.lastMatchScore !=
                                                null && (
                                                <span className="rounded-full border border-violet-500/40 bg-violet-500/10 px-3 py-1 font-mono text-sm font-bold text-violet-300">
                                                    {jd.lastMatchScore}%
                                                    match
                                                </span>
                                            )}
                                        </div>

                                        <div className="mt-4 flex flex-wrap gap-3">
                                            <button
                                                type="button"
                                                disabled={
                                                    matchingSavedId ===
                                                    jd._id
                                                }
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleMatchSavedJD(
                                                        jd
                                                    );
                                                }}
                                                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:opacity-60"
                                            >
                                                <RefreshCw
                                                    size={15}
                                                    className={
                                                        matchingSavedId ===
                                                        jd._id
                                                            ? "animate-spin"
                                                            : ""
                                                    }
                                                />
                                                {matchingSavedId ===
                                                jd._id
                                                    ? "Matching..."
                                                    : "Re-match"}
                                            </button>

                                            <button
                                                type="button"
                                                disabled={
                                                    deletingSavedId ===
                                                    jd._id
                                                }
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDeleteSavedJD(
                                                        jd
                                                    );
                                                }}
                                                className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-500/20 disabled:opacity-60"
                                            >
                                                <Trash2 size={15} />
                                                {deletingSavedId ===
                                                jd._id
                                                    ? "Deleting..."
                                                    : "Delete"}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="mt-5 text-sm text-slate-500">
                                No saved jobs yet. Paste a JD above
                                and save it to track your match over
                                time.
                            </p>
                        )}
                    </div>
                </motion.div>
            )}
        </motion.div>
    );
};

export default ResumeUploader;
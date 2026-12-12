import { useState } from "react";
import { motion } from "framer-motion";
import ATSDashboard from "./ATSDashboard";
import {
    UploadCloud,
    FileText,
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
} from "@/api/resume.api";

const ResumeUploader = () => {
    const { user } = useAuth();
    const [file, setFile] = useState(null);

    const [uploading, setUploading] = useState(false);

    const [uploadedResume, setUploadedResume] =
        useState(null);

    const [analysis, setAnalysis] =
        useState(null);

    const [jobDescription, setJobDescription] =
        useState("");

    const [matching, setMatching] = useState(false);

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
                user._id || user.id
            );

            setUploadedResume(res.resume);

            setAnalysis(res.analysis);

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
                user._id || user.id,
                jobDescription
            );

            setUploadedResume(res.resume);

            setAnalysis(res.analysis);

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
                ) : uploadedResume ? (
                    <>
                        <CheckCircle />
                        Uploaded Successfully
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
                    <ATSDashboard analysis={analysis} />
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
                </motion.div>
            )}
        </motion.div>
    );
};

export default ResumeUploader;
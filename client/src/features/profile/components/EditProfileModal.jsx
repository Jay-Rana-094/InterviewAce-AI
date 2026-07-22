import { useState, useEffect } from "react";
import { X, Save } from "lucide-react";
import { updateProfile } from "@/services/profileService";

const companies = [
    "Amazon",
    "Google",
    "Microsoft",
    "Apple",
    "Meta",
    "Netflix",
    "Adobe",
    "Uber",
    "Flipkart",
    "Goldman Sachs",
];

const languages = [
    "cpp",
    "java",
    "python",
    "javascript",
];

const EditProfileModal = ({
    open,
    onClose,
    user,
    onProfileUpdated,
}) => {
    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState({

        name: user?.name || "",
        targetCompany: user?.targetCompany || "",
        preferredLanguage:
            user?.preferredLanguage || "cpp",
        weeklyGoal: user?.weeklyGoal || 20,
    });
    useEffect(() => {
        setForm({
            name: user?.name || "",
            targetCompany:
                user?.targetCompany || "",
            preferredLanguage:
                user?.preferredLanguage ||
                "cpp",
            weeklyGoal:
                user?.weeklyGoal || 20,
        });
    }, [user, open]);
    if (!open) return null;

    const handleChange = (e) => {
        setForm((prev) => ({
            ...prev,
            [e.target.name]:
                e.target.name === "weeklyGoal"
                    ? Number(e.target.value)
                    : e.target.value,
        }));
    };

    const handleSave = async () => {
        try {
            setLoading(true);

            const updated = await updateProfile(
                user.id,
                form
            );

            localStorage.setItem(
                "user",
                JSON.stringify({
                    ...JSON.parse(localStorage.getItem("user")),
                    ...updated,
                    id:
                        updated.id ||
                        updated._id ||
                        user.id,
                })
            );

            onProfileUpdated(updated);

            onClose();

        } catch (err) {
            console.error(err);
            alert("Failed to update profile.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">

            <div className="w-full max-w-xl rounded-3xl border border-slate-700 bg-slate-900 p-8 shadow-2xl">

                <div className="mb-8 flex items-center justify-between">

                    <div>

                        <h2 className="text-3xl font-bold text-white">
                            Edit Profile
                        </h2>

                        <p className="mt-1 text-slate-400">
                            Update your InterviewAce profile.
                        </p>

                    </div>

                    <button
                        onClick={onClose}
                        className="rounded-xl p-2 hover:bg-slate-800"
                    >
                        <X className="text-white" />
                    </button>

                </div>

                <div className="space-y-6">

                    <div>

                        <label className="mb-2 block text-sm text-slate-400">
                            Name
                        </label>

                        <input
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
                        />

                    </div>

                    <div>

                        <label className="mb-2 block text-sm text-slate-400">
                            Email
                        </label>

                        <input
                            value={user.email}
                            readOnly
                            className="w-full rounded-xl border border-slate-800 bg-slate-800 px-4 py-3 text-slate-400"
                        />

                    </div>

                    <div>

                        <label className="mb-2 block text-sm text-slate-400">
                            Target Company
                        </label>

                        <select
                            name="targetCompany"
                            value={form.targetCompany}
                            onChange={handleChange}
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none"
                        >

                            <option value="">
                                Select Company
                            </option>

                            {companies.map((company) => (
                                <option
                                    key={company}
                                    value={company}
                                >
                                    {company}
                                </option>
                            ))}

                        </select>

                    </div>

                    <div>

                        <label className="mb-2 block text-sm text-slate-400">
                            Preferred Language
                        </label>

                        <select
                            name="preferredLanguage"
                            value={form.preferredLanguage}
                            onChange={handleChange}
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none"
                        >

                            {languages.map((language) => (
                                <option
                                    key={language}
                                    value={language}
                                >
                                    {language.toUpperCase()}
                                </option>
                            ))}

                        </select>

                    </div>

                    <div>

                        <label className="mb-2 block text-sm text-slate-400">
                            Weekly Goal
                        </label>

                        <input
                            type="number"
                            min="1"
                            max="200"
                            name="weeklyGoal"
                            value={form.weeklyGoal}
                            onChange={handleChange}
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none"
                        />

                    </div>

                </div>

                <div className="mt-10 flex justify-end gap-4">

                    <button
                        onClick={onClose}
                        className="rounded-xl border border-slate-700 px-6 py-3 hover:bg-slate-800"
                    >
                        Cancel
                    </button>

                    <button
                        onClick={handleSave}
                        disabled={loading}
                        className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                    >

                        <Save size={18} />

                        {loading
                            ? "Saving..."
                            : "Save Changes"}

                    </button>

                </div>

            </div>

        </div>
    );
};

export default EditProfileModal;
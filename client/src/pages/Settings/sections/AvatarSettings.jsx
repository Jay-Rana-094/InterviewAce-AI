import { useState } from "react";
import {
    Camera,
    Loader2,
    Trash2,
} from "lucide-react";

import { deleteAvatar } from "@/services/uploadService";
import { uploadAvatar } from "@/services/uploadService";

const AvatarSettings = () => {
    const [user, setUser] = useState(
        JSON.parse(localStorage.getItem("user"))
    );

    const [uploading, setUploading] = useState(false);

    const handleAvatarUpload = async (e) => {
        const file = e.target.files[0];

        if (!file) return;

        try {
            setUploading(true);

            const updatedUser = await uploadAvatar(user.id, file);

            localStorage.setItem(
                "user",
                JSON.stringify({
                    ...user,
                    ...updatedUser,
                    id: updatedUser._id || user.id,
                })
            );

            setUser({
                ...user,
                ...updatedUser,
                id: updatedUser._id || user.id,
            });

        } catch (err) {
            console.error(err);
            alert("Avatar upload failed.");
        } finally {
            setUploading(false);
        }
    };
    const handleDeleteAvatar = async () => {
        if (!window.confirm("Delete your profile picture?"))
            return;

        try {
            setUploading(true);

            const updatedUser = await deleteAvatar(
                user.id
            );

            localStorage.setItem(
                "user",
                JSON.stringify({
                    ...user,
                    ...updatedUser,
                    id: updatedUser._id || user.id,
                })
            );

            setUser({
                ...user,
                ...updatedUser,
                id: updatedUser._id || user.id,
            });

        } catch (err) {
            console.error(err);
            alert("Failed to delete avatar.");
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="rounded-3xl border border-slate-800 bg-slate-900 p-8">

            <h2 className="text-2xl font-bold text-white">
                Profile Picture
            </h2>

            <p className="mt-2 text-slate-400">
                Upload a profile picture for your InterviewAce account.
            </p>

            <div className="mt-8 flex items-center gap-8">

                <div className="relative group">

                    <img
                        src={
                            user?.avatar ||
                            "https://ui-avatars.com/api/?background=2563eb&color=fff&name=" +
                            encodeURIComponent(user?.name || "User")
                        }
                        alt="avatar"
                        className="h-32 w-32 rounded-full object-cover border-4 border-slate-700"
                    />

                    <label className="absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-black/60 opacity-0 transition group-hover:opacity-100">

                        {uploading ? (
                            <Loader2 className="animate-spin text-white" />
                        ) : (
                            <Camera className="text-white" />
                        )}

                        <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleAvatarUpload}
                        />

                    </label>

                </div>

                <div>

                    <div>

                        <h3 className="text-xl font-semibold text-white">
                            {user?.name}
                        </h3>

                        <p className="text-slate-400">
                            {user?.email}
                        </p>

                        <div className="mt-5 flex gap-3">

                            <label className="cursor-pointer rounded-xl bg-blue-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-blue-700">

                                Change Photo

                                <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handleAvatarUpload}
                                />

                            </label>

                            {user?.avatar && (
                                <button
                                    onClick={handleDeleteAvatar}
                                    className="flex items-center gap-2 rounded-xl border border-red-500 px-5 py-2 text-sm text-red-400 transition hover:bg-red-500/10"
                                >
                                    <Trash2 size={16} />
                                    Delete
                                </button>
                            )}

                        </div>

                        <p className="mt-5 text-sm text-slate-500">
                            JPG, PNG or WEBP
                            <br />
                            Maximum size: 5 MB
                        </p>

                    </div>

                </div>

            </div>

        </div>
    );
};

export default AvatarSettings;
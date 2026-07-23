import { useEffect, useState } from "react";
// import SettingsCard from "@/components/settings/SettingsCard";
import {
  getProfile,
  updateProfile,
} from "@/services/profileService";
import {
  User,
  Pencil,
  Save,
  X,
} from "lucide-react";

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

const AccountSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    targetCompany: "",
    preferredLanguage: "cpp",
    weeklyGoal: 20,
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const localUser = JSON.parse(
        localStorage.getItem("user")
      );

      const id =
        localUser?._id || localUser?.id;

      if (!id) return;

      const user = await getProfile(id);

      setForm({
        name: user.name,
        email: user.email,
        targetCompany:
          user.targetCompany || "",
        preferredLanguage:
          user.preferredLanguage || "cpp",
        weeklyGoal:
          user.weeklyGoal || 20,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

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
      setSaving(true);

      const localUser = JSON.parse(
        localStorage.getItem("user")
      );

      const id =
        localUser?._id || localUser?.id;

      const updated = await updateProfile(
        id,
        form
      );

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...localUser,
          ...updated,
        })
      );

      setEditing(false);

      alert("Profile Updated Successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div className="text-center text-slate-400">
        Loading...
      </div>
    );

  return (
    <SettingsCard
      title="Account Settings"
      description="Manage your personal information."
    >
      {/* Header */}

      <div className="mb-10 flex items-center justify-between">

        <div className="flex items-center gap-5">

  <img
    src={
      JSON.parse(localStorage.getItem("user"))?.avatar ||
      `https://ui-avatars.com/api/?background=2563eb&color=fff&name=${encodeURIComponent(
        form.name || "User"
      )}`
    }
    alt="Profile"
    className="h-20 w-20 rounded-full border-4 border-slate-700 object-cover"
  />

  <div>
    <h3 className="text-2xl font-semibold text-white">
      {form.name}
    </h3>

    <p className="text-slate-400">
      {form.email}
    </p>

    <p className="mt-1 text-sm text-slate-500">
      Your public profile information
    </p>
  </div>

</div>

        {!editing ? (
          <button
            onClick={() => setEditing(true)}
            className="flex items-center gap-2 rounded-xl border border-slate-700 px-5 py-2 text-white transition hover:bg-slate-800"
          >
            <Pencil size={18} />
            Edit Profile
          </button>
        ) : (
          <div className="flex gap-3">

            <button
              onClick={() => {
                fetchProfile();
                setEditing(false);
              }}
              className="flex items-center gap-2 rounded-xl border border-slate-700 px-5 py-2 text-white hover:bg-slate-800"
            >
              <X size={18} />
              Cancel
            </button>

            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700"
            >
              <Save size={18} />

              {saving
                ? "Saving..."
                : "Save"}
            </button>

          </div>
        )}

      </div>

      <div className="grid gap-6 md:grid-cols-2">

        {/* Name */}

        <div>

          <label className="mb-2 block text-sm text-slate-400">
            Name
          </label>

          {editing ? (
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
            />
          ) : (
            <div className="rounded-xl bg-slate-900 px-4 py-3 text-white">
              {form.name}
            </div>
          )}

        </div>

        {/* Email */}

        <div>

          <label className="mb-2 block text-sm text-slate-400">
            Email
          </label>

          <div className="rounded-xl bg-slate-900 px-4 py-3 text-slate-400">
            {form.email}
          </div>

        </div>

        {/* Company */}

        <div>

          <label className="mb-2 block text-sm text-slate-400">
            Target Company
          </label>

          {editing ? (
            <select
              name="targetCompany"
              value={form.targetCompany}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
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
          ) : (
            <div className="rounded-xl bg-slate-900 px-4 py-3 text-white">
              {form.targetCompany || "-"}
            </div>
          )}

        </div>

        {/* Language */}

        <div>

          <label className="mb-2 block text-sm text-slate-400">
            Preferred Language
          </label>

          {editing ? (
            <select
              name="preferredLanguage"
              value={form.preferredLanguage}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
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
          ) : (
            <div className="rounded-xl bg-slate-900 px-4 py-3 text-white">
              {form.preferredLanguage.toUpperCase()}
            </div>
          )}

        </div>

      </div>

      {/* Weekly Goal */}

      <div className="mt-6">

        <label className="mb-2 block text-sm text-slate-400">
          Weekly Goal
        </label>

        {editing ? (
          <input
            type="number"
            min="1"
            max="200"
            name="weeklyGoal"
            value={form.weeklyGoal}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
          />
        ) : (
          <div className="rounded-xl bg-slate-900 px-4 py-3 text-white">
            {form.weeklyGoal} Problems / Week
          </div>
        )}

      </div>

    </SettingsCard>
  );
};

export default AccountSettings;
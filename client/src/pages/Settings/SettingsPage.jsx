import AvatarSettings from "./sections/AvatarSettings";
import AccountSettings from "./sections/AccountSettings";
import MemorySettings from "./sections/MemorySettings";
// import ThemeSettings from "./sections/ThemeSettings";

const SettingsPage = () => {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-6 py-8">

      <div>
        <h1 className="text-4xl font-bold text-white">
          Settings
        </h1>

        <p className="mt-2 text-slate-400">
          Manage your InterviewAce account and preferences.
        </p>
      </div>

      <AvatarSettings />

      <AccountSettings />

      <MemorySettings />

      {/* <ThemeSettings /> */}

    </div>
  );
};

export default SettingsPage;
import { useState } from "react";

import SettingsSidebar from "@/components/settings/SettingsSidebar";

import AccountSettings from "@/components/settings/AccountSettings";
import AppearanceSettings from "@/components/settings/AppearanceSettings";
import NotificationSettings from "@/components/settings/NotificationSettings";
import LearningSettings from "@/components/settings/LearningSettings";
import SecuritySettings from "@/components/settings/SecuritySettings";
import PrivacySettings from "@/components/settings/PrivacySettings";
import DangerZone from "@/components/settings/DangerZone";

const SettingsPage = () => {
    const [activeTab, setActiveTab] = useState("account");

    const renderContent = () => {
        switch (activeTab) {
            case "account":
                return <AccountSettings />;

            case "appearance":
                return <AppearanceSettings />;

            case "notifications":
                return <NotificationSettings />;

            case "learning":
                return <LearningSettings />;

            case "security":
                return <SecuritySettings />;

            case "privacy":
                return <PrivacySettings />;

            case "danger":
                return <DangerZone />;

            default:
                return <AccountSettings />;
        }
    };

    return (
        <div className="space-y-8">

            <div>

                <h1 className="text-4xl font-bold text-white">
                    Settings
                </h1>

                <p className="mt-2 text-slate-400">
                    Manage your InterviewAce preferences and account.
                </p>

            </div>

            <div className="grid gap-8 lg:grid-cols-[280px_1fr]">

                <SettingsSidebar
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                />

                <div>
                    {renderContent()}
                </div>

            </div>

        </div>
    );
};

export default SettingsPage;
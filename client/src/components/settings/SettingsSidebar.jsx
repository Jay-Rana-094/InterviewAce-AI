import {
    User,
    Shield,
    Palette,
    Bell,
    Brain,
    Database,
    TriangleAlert,
} from "lucide-react";

const items = [
    {
        id: "account",
        title: "Account",
        icon: User,
    },
    {
        id: "appearance",
        title: "Appearance",
        icon: Palette,
    },
    {
        id: "notifications",
        title: "Notifications",
        icon: Bell,
    },
    {
        id: "learning",
        title: "Learning",
        icon: Brain,
    },
    {
        id: "security",
        title: "Security",
        icon: Shield,
    },
    {
        id: "privacy",
        title: "Privacy",
        icon: Database,
    },
    {
        id: "danger",
        title: "Danger Zone",
        icon: TriangleAlert,
    },
];

const SettingsSidebar = ({
    activeTab,
    setActiveTab,
}) => {
    return (
        <aside className="rounded-2xl border border-slate-800 bg-slate-900 p-4">

            <nav className="space-y-2">

                {items.map((item) => {
                    const Icon = item.icon;

                    return (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 transition-all
                                ${
                                    activeTab === item.id
                                        ? "bg-blue-600 text-white"
                                        : "text-slate-300 hover:bg-slate-800"
                                }`}
                        >
                            <Icon size={18} />

                            <span className="font-medium">
                                {item.title}
                            </span>
                        </button>
                    );
                })}

            </nav>

        </aside>
    );
};

export default SettingsSidebar;
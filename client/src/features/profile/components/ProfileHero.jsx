import { Calendar, Mail, Pencil } from "lucide-react";

const ProfileHero = ({
  user,
  onEdit,
}) => {
  return (
    <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900">

      {/* Banner */}

      <div className="h-36 bg-linear-to-r from-blue-600 via-indigo-600 to-purple-700" />

      <div className="relative px-10 pb-10">

        <div className="-mt-16 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">

          <div className="flex items-end gap-6">

            {/* Profile Picture */}

            <div className="h-32 w-32 overflow-hidden rounded-full border-4 border-slate-900 shadow-2xl">

              <img
                src={
                  user?.avatar ||
                  `https://ui-avatars.com/api/?background=2563eb&color=fff&size=256&name=${encodeURIComponent(
                    user?.name || "User"
                  )}`
                }
                alt={user?.name}
                className="h-full w-full object-cover"
              />

            </div>

            {/* User Info */}

            <div className="pb-1">

              <h1 className="font-display text-4xl font-bold text-white">
                {user?.name}
              </h1>

              <div className="mt-4 flex flex-wrap gap-5 text-slate-400">

                <div className="flex items-center gap-2 mt-2">
                  <Mail size={16} />
                  {user?.email}
                </div>
                <div className="flex items-center gap-2">
                <Calendar size={18} />
                {user?.createdAt
                  ? `Joined ${new Date(user.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}`
                  : "Joined InterviewAce AI"}
                </div>
              </div>

            </div>

          </div>

          {/* Edit Button */}

          <button
            onClick={onEdit}
            className="flex items-center gap-2 rounded-2xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 "
          >
            <Pencil size={18} />
            Edit Profile
          </button>

        </div>

      </div>

    </div>
  );
};

export default ProfileHero;
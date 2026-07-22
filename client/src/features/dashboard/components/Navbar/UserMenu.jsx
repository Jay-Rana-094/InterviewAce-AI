import { Bell } from "lucide-react";

const UserMenu = () => {
  return (
    <div className="flex items-center gap-5">
      <button className="rounded-full p-2 hover:bg-slate-800">
        <Bell />
      </button>

      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 font-bold">
          J
        </div>

        <div>
          <h3 className="font-semibold">
            Jay
          </h3>

          <p className="text-xs text-slate-500">
            Premium User
          </p>
        </div>
      </div>
    </div>
  );
};

export default UserMenu;
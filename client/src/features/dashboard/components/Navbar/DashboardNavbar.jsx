import { LogOut, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

const DashboardNavbar = () => {
  const navigate = useNavigate();
  const { user, logoutUser } = useAuth();

  const handleLogout = () => {
    logoutUser();
    navigate("/", { replace: true });
  };

  return (
    <header className="h-20 border-b border-slate-800 bg-slate-950 px-8 flex items-center justify-between">

      <div>
        <h1 className="text-2xl font-bold text-white">
          Dashboard
        </h1>

        <p className="text-slate-400 text-sm">
          Welcome back, {user?.name}
        </p>
      </div>

      <div className="flex items-center gap-5">

        <div className="flex items-center gap-3">

          <div className="h-10 w-10 overflow-hidden rounded-full border border-slate-700">

            <img
              src={
                user?.avatar ||
                `https://ui-avatars.com/api/?background=2563eb&color=fff&name=${encodeURIComponent(
                  user?.name || "User"
                )}`
              }
              alt={user?.name}
              className="h-full w-full object-cover"
            />

          </div>

          <div>
            <h3 className="text-white font-semibold">
              {user?.name}
            </h3>

            <p className="text-slate-400 text-xs">
              {user?.email}
            </p>
          </div>

        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-white hover:bg-red-700 transition"
        >
          <LogOut size={18} />
          Logout
        </button>

      </div>

    </header>
  );
};

export default DashboardNavbar;
import { NavLink } from "react-router-dom";

const SidebarItem = ({ icon: Icon, title, path }) => {
  return (
    <NavLink
      to={path}
      className={({ isActive }) =>
        `group relative flex h-11 w-11 items-center justify-center rounded-full transition-all duration-300
        ${
          isActive
            ? "bg-blue-600/20 text-blue-400 shadow-[0_0_20px_rgba(37,99,235,0.35)]"
            : "text-slate-400 hover:bg-white/5 hover:text-white"
        }`
      }
    >
      <Icon size={20} />

      <span className="pointer-events-none absolute left-full ml-4 whitespace-nowrap rounded-lg border border-white/10 bg-slate-900 px-3 py-1.5 text-xs font-medium text-white opacity-0 shadow-xl transition-opacity duration-200 group-hover:opacity-100">
        {title}
      </span>
    </NavLink>
  );
};

export default SidebarItem;

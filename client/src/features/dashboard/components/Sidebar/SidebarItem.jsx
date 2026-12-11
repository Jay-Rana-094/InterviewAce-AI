import { NavLink } from "react-router-dom";

const SidebarItem = ({ icon: Icon, title, path, expanded }) => {
  return (
    <NavLink
      to={path}
      title={title}
      className={({ isActive }) =>
        expanded
          ? `flex h-11 w-full items-center gap-3 rounded-2xl px-3 transition-all duration-300
            ${
              isActive
                ? "bg-blue-600/20 text-blue-400 shadow-[0_0_20px_rgba(37,99,235,0.25)]"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            }`
          : `flex h-11 w-11 items-center justify-center rounded-full transition-all duration-300
            ${
              isActive
                ? "bg-blue-600/20 text-blue-400 shadow-[0_0_20px_rgba(37,99,235,0.35)]"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            }`
      }
    >
      <Icon size={20} className="shrink-0" />

      {expanded && <span className="font-medium">{title}</span>}
    </NavLink>
  );
};

export default SidebarItem;

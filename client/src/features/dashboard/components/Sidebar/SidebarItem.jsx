import { NavLink } from "react-router-dom";

const SidebarItem = ({ icon: Icon, title, path, collapsed }) => {
  return (
    <NavLink
      to={path}
      className={({ isActive }) =>
        `flex items-center gap-4 rounded-xl px-4 py-3 transition-all duration-300
        ${
          isActive
            ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
            : "text-slate-400 hover:bg-slate-800 hover:text-white"
        }`
      }
    >
      <Icon size={22} />

      {!collapsed && (
        <span className="font-medium">
          {title}
        </span>
      )}
    </NavLink>
  );
};

export default SidebarItem;
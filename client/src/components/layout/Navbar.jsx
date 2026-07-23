// import { Link, NavLink } from "react-router-dom";
// import Logo from "@/components/common/Logo";
// import ThemeToggle from "@/components/common/ThemeToggle";
// import Button from "@/components/common/Button";

// const Navbar = () => {
//   return (
//     <nav className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/70 backdrop-blur-xl">
//       <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        
//         {/* Logo */}
//         <Link to="/">
//           <Logo />
//         </Link>

//         {/* Navigation Links */}
//         <div className="hidden items-center gap-8 md:flex">
//           <NavLink
//             to="/"
//             className={({ isActive }) =>
//               isActive
//                 ? "font-semibold text-blue-500"
//                 : "text-slate-300 transition hover:text-white"
//             }
//           >
//             Home
//           </NavLink>

//           <NavLink
//             to="/login"
//             className={({ isActive }) =>
//               isActive
//                 ? "font-semibold text-blue-500"
//                 : "text-slate-300 transition hover:text-white"
//             }
//           >
//             Login
//           </NavLink>

//           <NavLink
//             to="/register"
//             className={({ isActive }) =>
//               isActive
//                 ? "font-semibold text-blue-500"
//                 : "text-slate-300 transition hover:text-white"
//             }
//           >
//             Register
//           </NavLink>
//         </div>

//         {/* Right Side */}
//         <div className="flex items-center gap-4">
//           <ThemeToggle />

//           <Link to="/login">
//             <Button variant="outline">
//               Login
//             </Button>
//           </Link>

//           <Link to="/register">
//             <Button>
//               Get Started
//             </Button>
//           </Link>
//         </div>

//       </div>
//     </nav>
//   );
// };

// export default Navbar;
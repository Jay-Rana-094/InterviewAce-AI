// import SettingsCard from "@/components/settings/SettingsCard";
// import { Moon, Sun, Monitor } from "lucide-react";
// import { useTheme } from "@/context/ThemeContext";

// const ThemeSettings = () => {
//   const { theme, setTheme } = useTheme();

//   const options = [
//     {
//       value: "dark",
//       label: "Dark",
//       icon: Moon,
//     },
//     {
//       value: "light",
//       label: "Light",
//       icon: Sun,
//     },
//     {
//       value: "system",
//       label: "System",
//       icon: Monitor,
//     },
//   ];

//   return (
//     <SettingsCard
//       title="Appearance"
//       description="Choose your preferred theme."
//     >
//       <div className="grid gap-4 md:grid-cols-3">

//         {options.map((option) => {
//           const Icon = option.icon;

//           return (
//             <button
//               key={option.value}
//               onClick={() =>
//                 setTheme(option.value)
//               }
//               className={`rounded-2xl border p-6 transition ${
//                 theme === option.value
//                   ? "border-blue-500 bg-blue-600/20"
//                   : "border-slate-700 hover:border-slate-500"
//               }`}
//             >
//               <Icon
//                 size={30}
//                 className="mx-auto mb-3"
//               />

//               <p className="font-semibold">
//                 {option.label}
//               </p>
//             </button>
//           );
//         })}

//       </div>
//     </SettingsCard>
//   );
// };

// export default ThemeSettings;
// const companies = [
//   "Google",
//   "Microsoft",
//   "Amazon",
//   "Meta",
//   "Apple",
//   "Netflix",
//   "Adobe",
//   "Atlassian",
//   "Uber",
//   "NVIDIA",
//   "Salesforce",
//   "Oracle",
// ];

// const CompanyMarquee = () => {
//   return (
//     <div className="overflow-hidden">
//       <div className="flex min-w-max animate-[marquee_30s_linear_infinite] gap-16">
//         {[...companies, ...companies].map((company, index) => (
//           <div
//             key={`${company}-${index}`}
//             className="text-lg font-semibold tracking-wide text-slate-400 transition hover:text-blue-400"
//           >
//             {company}
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// };

// export default CompanyMarquee;
import WorkspaceNavbar from "./components/WorkspaceNavbar";
import ProblemPanel from "./components/ProblemPanel";
import EditorPanel from "./components/EditorPanel";
import ConsolePanel from "./components/ConsolePanel";

const CodingWorkspace = () => {
  return (
    <div className="h-screen bg-[#0f172a] text-white overflow-hidden">

      <WorkspaceNavbar />

      <div className="grid h-[calc(100vh-72px)] grid-cols-12">

        {/* LEFT */}

        <div className="col-span-5 border-r border-slate-800">

          <ProblemPanel />

        </div>

        {/* RIGHT */}

        <div className="col-span-7 flex h-full flex-col">

          {/* Editor */}

          <div className="flex-3 overflow-hidden">
            <EditorPanel />
          </div>

          {/* Console */}

          <div className="flex-1 border-t border-slate-800">
            <ConsolePanel />
          </div>

        </div>

      </div>

    </div>
  );
};

export default CodingWorkspace;
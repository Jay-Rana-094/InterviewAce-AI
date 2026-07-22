import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Editor from "@monaco-editor/react";
import sampleProblems from "../data/sampleProblems";

const languageMap = {
  cpp: "cpp",
  java: "java",
  python: "python",
  javascript: "javascript",
};

const EditorPanel = () => {
  const { id } = useParams();

  const problem = sampleProblems[id];

  const [language, setLanguage] = useState("cpp");

  const [code, setCode] = useState("");

  /*
      Whenever the opened problem changes,
      load its starter code.
  */

  useEffect(() => {
    if (!problem) return;

    setCode(problem.starterCode?.[language] || "");
  }, [problem, language]);

  /*
      Expose current editor state
      to Run / Submit buttons.
  */

  useEffect(() => {
    window.editorState = {
      getCode: () => code,
      getLanguage: () => language,
      setCode,
    };
  }, [code, language]);

  if (!problem) {
    return (
      <div className="flex h-full items-center justify-center text-slate-400">
        Problem not found.
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-[#1e1e1e]">

      {/* Toolbar */}

      <div className="flex items-center justify-between border-b border-slate-700 px-6 py-4">

        <h2 className="font-semibold text-white">
          Solution
        </h2>

        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-white"
        >
          <option value="cpp">C++</option>
          <option value="java">Java</option>
          <option value="python">Python</option>
          <option value="javascript">JavaScript</option>
        </select>

      </div>

      <Editor
        height="100%"
        language={languageMap[language]}
        value={code}
        onChange={(value) => setCode(value || "")}
        theme="vs-dark"
        options={{
          fontSize: 15,
          minimap: {
            enabled: true,
          },
          scrollBeyondLastLine: false,
          automaticLayout: true,
          wordWrap: "on",
          tabSize: 4,
          fontFamily: "JetBrains Mono",
          suggestOnTriggerCharacters: true,
          quickSuggestions: true,
          bracketPairColorization: {
            enabled: true,
          },
        }}
      />

    </div>
  );
};

export default EditorPanel;
import {
  executeCPP,
  executePython,
  executeJS,
} from "../services/codeRunner.service.js";

export const runCode = async (req, res) => {
  try {
    const { language, code } = req.body;

    let output = "";

    switch (language) {
      case "cpp":
        output = await executeCPP(code);
        break;

      case "python":
        output = await executePython(code);
        break;

      case "javascript":
        output = await executeJS(code);
        break;

      default:
        return res.status(400).json({
          success: false,
          output: "Unsupported language",
        });
    }

    return res.json({
      success: true,
      output,
    });

  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      output: err.stderr || err.message,
    });
  }
};
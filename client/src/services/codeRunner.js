export const runCode = async (
  language,
  code,
  input = ""
) => {
  const response = await fetch(
    "http://localhost:5001/api/code/run",
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        language,
        code,
        input,
      }),
    }
  );

  if (!response.ok) {
  const err = await response.json();
  throw new Error(err.output || err.message || "Failed to execute code.");
}

  return response.json();
};
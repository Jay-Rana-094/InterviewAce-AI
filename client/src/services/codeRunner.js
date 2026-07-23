export const runCode = async (
  language,
  code,
  input = ""
) => {
  const response = await fetch(
`${import.meta.env.VITE_API_URL}/code/run`,    {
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
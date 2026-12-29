import { authFetch } from "../api/http.js";

export const saveProgress = async (problem) => {
  const user = JSON.parse(localStorage.getItem("user"));
console.log(user);
  const response = await authFetch(
`${import.meta.env.VITE_API_URL}/progress/save`,    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId: user.id || user._id,
        ...problem,
      }),
    }
  );

  return response.json();
};
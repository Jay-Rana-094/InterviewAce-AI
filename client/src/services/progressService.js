export const saveProgress = async (problem) => {
  const user = JSON.parse(localStorage.getItem("user"));
console.log(user);
  const response = await fetch(
    "http://localhost:5001/api/progress/save",
    {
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
import API from "./axios";

export const googleLogin = async (credential) => {
  const { data } = await API.post("/auth/google", {
    credential,
  });

  return data;
};
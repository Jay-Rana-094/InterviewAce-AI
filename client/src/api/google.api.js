import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

export const googleLogin = async (credential) => {
  const { data } = await API.post("/auth/google", {
    credential,
  });

  return data;
};
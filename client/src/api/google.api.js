import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5001/api",
});

export const googleLogin = async (credential) => {
  const { data } = await API.post("/auth/google", {
    credential,
  });

  return data;
};
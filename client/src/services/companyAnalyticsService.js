import axios from "axios";

export const getCompanyAnalytics = async (userId) => {
  const res = await axios.get(
`${import.meta.env.VITE_API_URL}/company-analytics/${userId}`  );

  return res.data;
};
import API from "../api/axios.js";

export const getCompanyAnalytics = async (userId) => {
  const res = await API.get(`/company-analytics/${userId}`);

  return res.data;
};
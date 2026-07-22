import axios from "axios";

export const getCompanyAnalytics = async (userId) => {
  const res = await axios.get(
    `http://localhost:5001/api/company-analytics/${userId}`
  );

  return res.data;
};
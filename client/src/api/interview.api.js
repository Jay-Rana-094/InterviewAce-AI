import api from "./axios";

export const createInterview = async (data) => {
  const response = await api.post("/interview/create", data);
  return response.data;
};

export const getInterview = async (id) => {
  const response = await api.get(`/interview/${id}`);
  return response.data;
};

export const saveAnswer = async (
  interviewId,
  questionIndex,
  answer,
  progress = {}
) => {
  const response = await api.patch(
    `/interview/${interviewId}/answer`,
    {
      questionIndex,
      answer,
      ...progress,
    }
  );

  return response.data;
};

export const evaluateInterview = async (id) => {
  const response = await api.post(
    `/interview/${id}/evaluate`
  );

  return response.data;
};
export const getActiveInterview = async (userId) => {
  const response = await api.get(`/interview/active/${userId}`);
  return response.data;
};

export const updateInterviewProgress = async (
  interviewId,
  data
) => {
  const response = await api.patch(
    `/interview/${interviewId}/progress`,
    data
  );
  return response.data;
};

export const abandonInterview = async (interviewId, userId) => {
  const response = await api.post(
    `/interview/${interviewId}/abandon`,
    { userId }
  );
  return response.data;
};

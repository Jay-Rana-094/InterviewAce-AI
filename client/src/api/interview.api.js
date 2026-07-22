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
  answer
) => {
  const response = await api.patch(
    `/interview/${interviewId}/answer`,
    {
      questionIndex,
      answer,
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
import { createContext, useContext } from "react";

export const InterviewSessionContext = createContext(null);

export const useInterviewSession = () =>
  useContext(InterviewSessionContext);

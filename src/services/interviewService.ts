import api from '@/libs/axios';

export type InterviewType = 'ONLINE' | 'OFFLINE' | 'PHONE';

export interface InterviewApiResponse {
  id: string;
  applicationId: string;
  candidateName: string;
  candidateEmail: string;
  jobTitle: string;
  organizationName: string;
  title: string;
  interviewType: InterviewType;
  meetingUrl?: string;
  location?: string;
  startTime: string;
  endTime: string;
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
  scheduledBy?: string;
}

export interface CreateInterviewRequest {
  applicationId: string;
  title: string;
  interviewType: InterviewType;
  meetingUrl?: string;
  location?: string;
  startTime: string;
  endTime: string;
}

export const INTERVIEWS_UPDATED_EVENT = 'hireflow-interviews-updated';

interface ApiEnvelope<T> {
  data: T;
}

export const interviewService = {
  getInterviews: async (): Promise<InterviewApiResponse[]> => {
    const response = await api.get<ApiEnvelope<InterviewApiResponse[]>>('/interviews');
    return response.data.data;
  },

  scheduleInterview: async (request: CreateInterviewRequest): Promise<InterviewApiResponse> => {
    const response = await api.post<ApiEnvelope<InterviewApiResponse>>('/interviews', request);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event(INTERVIEWS_UPDATED_EVENT));
    }
    return response.data.data;
  },
};

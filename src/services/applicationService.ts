import api from '@/libs/axios';
import { ApplicationStage } from '@/types';

export interface SubmittedApplicationResponse {
  id: string;
  jobId: string;
  jobTitle: string;
  status: ApplicationStage;
  appliedAt: string;
}

interface ApiEnvelope<T> {
  data: T;
}

export const applicationService = {
  updateStatus: async (applicationId: string, status: string): Promise<SubmittedApplicationResponse> => {
    const response = await api.patch<ApiEnvelope<SubmittedApplicationResponse>>(
      `/applications/${applicationId}/status`,
      { status }
    );
    return response.data.data;
  },

  submitApplication: async (formData: FormData): Promise<SubmittedApplicationResponse> => {
    const response = await api.post<ApiEnvelope<SubmittedApplicationResponse>>(
      '/applications',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return response.data.data;
  },

  downloadResume: async (applicationId: string): Promise<{ file: Blob; fileName: string }> => {
    const response = await api.get(`/applications/${applicationId}/resume`, {
      responseType: 'blob',
    });
    const disposition = response.headers['content-disposition'] as string | undefined;
    const encodedFileName = disposition?.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
    const regularFileName = disposition?.match(/filename="?([^";]+)"?/i)?.[1];
    return {
      file: response.data,
      fileName: encodedFileName
        ? decodeURIComponent(encodedFileName)
        : regularFileName ?? `resume-${applicationId}`,
    };
  },
};

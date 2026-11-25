import api from '@/libs/axios';

export interface CandidatePortalApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  organizationName: string;
  status: string;
  stageName?: string;
  appliedAt: string;
  updatedAt: string;
}

export interface SavedJob {
  id: string;
  title: string;
  location?: string;
  employmentType?: string;
  experienceLevel?: string;
  salaryMin?: number;
  salaryMax?: number;
  currency?: string;
  deadline?: string;
  organizationName: string;
  savedAt: string;
}

export interface CandidateNotification {
  id: string;
  title: string;
  content?: string;
  type?: string;
  referenceId?: string;
  read: boolean;
  createdAt: string;
}

interface ApiEnvelope<T> {
  data: T;
}

export const candidatePortalService = {
  getApplications: async (): Promise<CandidatePortalApplication[]> => {
    const response = await api.get<ApiEnvelope<CandidatePortalApplication[]>>('/candidate-portal/applications');
    return response.data.data;
  },

  getSavedJobs: async (): Promise<SavedJob[]> => {
    const response = await api.get<ApiEnvelope<SavedJob[]>>('/candidate-portal/saved-jobs');
    return response.data.data;
  },

  saveJob: async (jobId: string): Promise<SavedJob> => {
    const response = await api.post<ApiEnvelope<SavedJob>>(`/candidate-portal/saved-jobs/${jobId}`);
    return response.data.data;
  },

  removeSavedJob: async (jobId: string): Promise<void> => {
    await api.delete(`/candidate-portal/saved-jobs/${jobId}`);
  },

  getNotifications: async (): Promise<CandidateNotification[]> => {
    const response = await api.get<ApiEnvelope<CandidateNotification[]>>('/candidate-portal/notifications');
    return response.data.data;
  },

  markNotificationAsRead: async (notificationId: string): Promise<CandidateNotification> => {
    const response = await api.patch<ApiEnvelope<CandidateNotification>>(
      `/candidate-portal/notifications/${notificationId}/read`
    );
    return response.data.data;
  },
};

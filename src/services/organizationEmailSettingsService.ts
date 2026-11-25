import api from '@/libs/axios';

export interface OrganizationEmailSettings {
  organizationId: string;
  gmailAddress?: string;
  configured: boolean;
  updatedAt?: string;
  cvPassedTemplate: string;
  interviewScheduledTemplate: string;
  applicationResultTemplate: string;
}

export interface SaveOrganizationEmailSettingsRequest {
  gmailAddress: string;
  appPassword: string;
  cvPassedTemplate: string;
  interviewScheduledTemplate: string;
  applicationResultTemplate: string;
}

interface ApiEnvelope<T> {
  data: T;
}

export const organizationEmailSettingsService = {
  get: async (): Promise<OrganizationEmailSettings> => {
    const response = await api.get<ApiEnvelope<OrganizationEmailSettings>>(
      '/organization/settings/email'
    );
    return response.data.data;
  },

  save: async (request: SaveOrganizationEmailSettingsRequest): Promise<OrganizationEmailSettings> => {
    const response = await api.put<ApiEnvelope<OrganizationEmailSettings>>(
      '/organization/settings/email',
      request
    );
    return response.data.data;
  },

  sendTestEmail: async (): Promise<void> => {
    await api.post('/organization/settings/email/test');
  },
};

import api from '@/libs/axios';
import { ApplicationStage } from '@/types';

export interface CandidateApplicationApiResponse {
  id: string;
  jobId: string;
  jobTitle: string;
  status: ApplicationStage;
  stageName?: string;
  appliedAt: string;
  resumeUrl?: string;
}

export interface CandidateApiResponse {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  address?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  summary?: string;
  createdAt: string;
  applications: CandidateApplicationApiResponse[];
}

export const candidateService = {
  getCandidates: async (): Promise<CandidateApiResponse[]> => {
    const response = await api.get('/candidates');
    return response.data.data;
  },
};

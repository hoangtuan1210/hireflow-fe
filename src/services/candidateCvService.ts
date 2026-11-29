import api from '@/libs/axios';

export type CandidateCvTemplate = 'MODERN' | 'CLASSIC' | 'MINIMAL';
export type CandidateCvSection = 'SUMMARY' | 'EXPERIENCE' | 'EDUCATION' | 'SKILLS';

export interface CandidateCvExperience {
  position: string;
  company: string;
  startDate: string;
  endDate: string;
  details: string;
}

export interface CandidateCvEducation {
  school: string;
  degree: string;
  startDate: string;
  endDate: string;
  details: string;
}

export interface CandidateCvContent {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  summary: string;
  experiences: CandidateCvExperience[];
  education: CandidateCvEducation[];
  skills: string[];
  sectionOrder: CandidateCvSection[];
}

export interface CandidateCv {
  id: string;
  title: string;
  template: CandidateCvTemplate;
  content: CandidateCvContent;
  createdAt: string;
  updatedAt: string;
}

export interface CandidateCvReview {
  score: number;
  summary: string;
  strengths: string[];
  gaps: string[];
  recommendations: Array<{
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    issue: string;
    suggestion: string;
  }>;
}

interface ApiEnvelope<T> {
  data: T;
}

interface SaveCandidateCvRequest {
  title: string;
  template: CandidateCvTemplate;
  content: CandidateCvContent;
}

export const candidateCvService = {
  getAll: async (): Promise<CandidateCv[]> => {
    const response = await api.get<ApiEnvelope<CandidateCv[]>>('/candidate-portal/cvs');
    return response.data.data;
  },

  create: async (request: SaveCandidateCvRequest): Promise<CandidateCv> => {
    const response = await api.post<ApiEnvelope<CandidateCv>>('/candidate-portal/cvs', request);
    return response.data.data;
  },

  update: async (id: string, request: SaveCandidateCvRequest): Promise<CandidateCv> => {
    const response = await api.put<ApiEnvelope<CandidateCv>>(`/candidate-portal/cvs/${id}`, request);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/candidate-portal/cvs/${id}`);
  },

  review: async (id: string, jobId: string): Promise<CandidateCvReview> => {
    const response = await api.post<ApiEnvelope<CandidateCvReview>>(
      `/candidate-portal/cvs/${id}/review`,
      null,
      { params: { jobId } }
    );
    return response.data.data;
  },
};

import api from '@/libs/axios';

export interface CreateJobDto {
  title: string;
  slug?: string;
  description: string;
  requirements?: string;
  benefits?: string;
  location?: string;
  employmentType?: string;
  experienceLevel?: string;
  salaryMin?: number | null;
  salaryMax?: number | null;
  currency?: string;
  status?: string;
  deadline?: string;
  skills?: string[];
  organizationId?: string;
}

export type UpdateJobDto = Omit<CreateJobDto, 'organizationId'>;
export type JobStatusUpdate = 'PUBLISHED' | 'CLOSED';

export interface JobApiResponse {
  id: string;
  organizationId: string;
  organizationName?: string;
  title: string;
  slug: string;
  description: string;
  requirements?: string;
  benefits?: string;
  location?: string;
  employmentType: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP';
  experienceLevel: string;
  salaryMin?: number;
  salaryMax?: number;
  currency: string;
  status: 'DRAFT' | 'PUBLISHED' | 'CLOSED' | 'ARCHIVED';
  deadline?: string;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
  skills?: string[];
  applicantsCount: number;
}

interface ApiEnvelope<T> {
  data: T;
}

export const jobService = {
  createJob: async (data: CreateJobDto) => {
    const response = await api.post('/jobs', data);
    return response.data;
  },

  updateJob: async (id: string, data: UpdateJobDto) => {
    const response = await api.put(`/jobs/${id}`, data);
    return response.data;
  },

  updateJobStatus: async (id: string, status: JobStatusUpdate) => {
    const response = await api.patch(`/jobs/${id}/status`, { status });
    return response.data;
  },

  getJobs: async (organizationId?: string): Promise<ApiEnvelope<JobApiResponse[]>> => {
    const params = organizationId ? { organizationId } : {};
    const response = await api.get<ApiEnvelope<JobApiResponse[]>>('/jobs', { params });
    return response.data;
  },

  getJobById: async (id: string) => {
    const response = await api.get(`/jobs/${id}`);
    return response.data;
  },
};

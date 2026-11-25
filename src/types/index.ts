// ==========================================
// HIREFLOW TYPES DEFINITION
// ==========================================

export type UserRole = 'OWNER' | 'ADMIN' | 'RECRUITER' | 'INTERVIEWER';
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'LOCKED';

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  avatarUrl?: string;
  status: UserStatus;
  role: UserRole;
  createdAt: string;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  description?: string;
  website?: string;
  logoUrl?: string;
  industry?: string;
  companySize?: string;
}

export type JobStatus = 'DRAFT' | 'PUBLISHED' | 'CLOSED' | 'ARCHIVED';
export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP';

export interface Job {
  id: string;
  organizationId: string;
  title: string;
  slug: string;
  department: string;
  location: string;
  employmentType: EmploymentType;
  experienceLevel: string;
  salaryMin?: number;
  salaryMax?: number;
  currency: string;
  status: JobStatus;
  deadline?: string;
  applicantsCount: number;
  publishedAt?: string;
  createdAt: string;
}

export type ApplicationStage =
  | 'APPLIED'
  | 'SCREENING'
  | 'SHORTLISTED'
  | 'INTERVIEW'
  | 'OFFERED'
  | 'HIRED'
  | 'REJECTED'
  | 'WITHDRAWN';

export interface Candidate {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  appliedJobTitle: string;
  appliedJobId: string;
  stage: ApplicationStage;
  rating?: number;
  experienceYears?: number;
  appliedAt: string;
  resumeUrl?: string;
}

export type InterviewType = 'ONLINE' | 'OFFLINE' | 'PHONE';
export type InterviewStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';

export interface Interview {
  id: string;
  applicationId: string;
  candidateName: string;
  candidateEmail: string;
  candidateAvatar?: string;
  jobTitle: string;
  title: string;
  interviewType: InterviewType;
  meetingUrl?: string;
  location?: string;
  startTime: string;
  endTime: string;
  status: InterviewStatus;
  interviewers: string[];
}

export interface PipelineStageMetric {
  stage: ApplicationStage;
  label: string;
  count: number;
  percentage: number;
  color: string;
}

export interface MonthlyTrend {
  month: string;
  applications: number;
  interviews: number;
  hired: number;
}

export interface DashboardMetricSummary {
  totalCandidates: number;
  candidatesGrowth?: number;
  activeJobs: number;
  expiringJobs: number;
  interviewsToday: number;
  interviewsWeek: number;
  hireRate: number | null;
  hireRateGrowth?: number;
}

export interface DashboardData {
  summary: DashboardMetricSummary;
  pipelineStages: PipelineStageMetric[];
  monthlyTrends: MonthlyTrend[];
  recentCandidates: Candidate[];
  upcomingInterviews: Interview[];
  activeJobs: Job[];
}

import { ApplicationStage } from '@/types';

export interface PipelineStageConfig {
  key: ApplicationStage;
  label: string;
  dotColor: string;
  description: string;
}

export interface KanbanCandidateItem {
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
  tags: string[];
  notesCount?: number;
}

import type {
  Candidate,
  DashboardMetricSummary,
  Interview,
  MonthlyTrend,
  PipelineStageMetric,
} from '@/types';
import type { CandidateApiResponse } from '@/services/candidateService';
import type { InterviewApiResponse } from '@/services/interviewService';
import type { JobApiResponse } from '@/services/jobService';

export type DashboardPeriod = 'week' | 'month' | 'quarter' | 'year';

export interface DashboardApplication {
  id: string;
  candidateId: string;
  fullName: string;
  email: string;
  phone?: string;
  jobId: string;
  jobTitle: string;
  status: CandidateApiResponse['applications'][number]['status'];
  appliedAt: string;
}

export interface DashboardJob {
  id: string;
  title: string;
  status: JobApiResponse['status'];
  location?: string;
  applicantsCount: number;
  deadline?: string;
}

export interface DashboardData {
  summary: DashboardMetricSummary;
  pipelineStages: PipelineStageMetric[];
  monthlyTrends: MonthlyTrend[];
  recentCandidates: Candidate[];
  upcomingInterviews: Interview[];
  activeJobs: DashboardJob[];
  applicationsInPeriod: DashboardApplication[];
}

const STAGES: Array<{
  stage: PipelineStageMetric['stage'];
  label: string;
  color: string;
}> = [
  { stage: 'APPLIED', label: 'Hồ sơ mới nộp', color: '#3B82F6' },
  { stage: 'SCREENING', label: 'Đang xét duyệt', color: '#F59E0B' },
  { stage: 'SHORTLISTED', label: 'Đạt yêu cầu', color: '#8B5CF6' },
  { stage: 'INTERVIEW', label: 'Phỏng vấn', color: '#EC4899' },
  { stage: 'OFFERED', label: 'Đề nghị việc', color: '#10B981' },
  { stage: 'HIRED', label: 'Đã nhận việc', color: '#059669' },
  { stage: 'REJECTED', label: 'Từ chối', color: '#DC2626' },
  { stage: 'WITHDRAWN', label: 'Đã rút đơn', color: '#A1A1AA' },
];

const PERIOD_LABELS: Record<DashboardPeriod, string> = {
  week: '7 ngày qua',
  month: 'Tháng này',
  quarter: 'Quý này',
  year: 'Năm nay',
};

function getPeriodStart(period: DashboardPeriod, now: Date): Date {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);

  if (period === 'week') {
    start.setDate(start.getDate() - 6);
  } else if (period === 'month') {
    start.setDate(1);
  } else if (period === 'quarter') {
    start.setMonth(Math.floor(start.getMonth() / 3) * 3, 1);
  } else {
    start.setMonth(0, 1);
  }
  return start;
}

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}`;
}

function formatAppliedAt(value: string): string {
  return new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value));
}

function createTrendBuckets(period: DashboardPeriod, now: Date): MonthlyTrend[] {
  const buckets: MonthlyTrend[] = [];

  if (period === 'week' || period === 'month') {
    const start = getPeriodStart(period, now);
    for (const date = new Date(start); date <= now; date.setDate(date.getDate() + 1)) {
      const current = new Date(date);
      buckets.push({
        month: period === 'week'
          ? new Intl.DateTimeFormat('vi-VN', { weekday: 'short', day: 'numeric' }).format(current)
          : String(current.getDate()),
        applications: 0,
        interviews: 0,
        hired: 0,
      });
    }
    return buckets;
  }

  const monthCount = period === 'quarter' ? 3 : 12;
  const startMonth = period === 'quarter' ? Math.floor(now.getMonth() / 3) * 3 : 0;
  for (let offset = 0; offset < monthCount; offset += 1) {
    const date = new Date(now.getFullYear(), startMonth + offset, 1);
    buckets.push({
      month: new Intl.DateTimeFormat('vi-VN', { month: 'short' }).format(date),
      applications: 0,
      interviews: 0,
      hired: 0,
    });
  }
  return buckets;
}

export function getDashboardPeriodLabel(period: DashboardPeriod): string {
  return PERIOD_LABELS[period];
}

export function buildDashboardData(
  candidates: CandidateApiResponse[],
  jobs: JobApiResponse[],
  interviews: InterviewApiResponse[],
  period: DashboardPeriod,
  now = new Date(),
): DashboardData {
  const allApplications = candidates.flatMap((candidate) =>
    candidate.applications.map((application) => ({
      id: application.id,
      candidateId: candidate.id,
      fullName: candidate.fullName,
      email: candidate.email,
      phone: candidate.phone,
      jobId: application.jobId,
      jobTitle: application.jobTitle,
      status: application.status,
      appliedAt: application.appliedAt,
    })),
  );
  const periodStart = getPeriodStart(period, now);
  const applicationsInPeriod = allApplications.filter((application) => {
    const appliedAt = new Date(application.appliedAt);
    return !Number.isNaN(appliedAt.getTime()) && appliedAt >= periodStart && appliedAt <= now;
  });
  const interviewsInPeriod = interviews.filter((interview) => {
    const startTime = new Date(interview.startTime);
    return interview.status !== 'CANCELLED'
      && !Number.isNaN(startTime.getTime())
      && startTime >= periodStart
      && startTime <= now;
  });
  const scheduledInterviews = interviews.filter((interview) => interview.status === 'SCHEDULED');
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);
  const tomorrowStart = new Date(todayStart);
  tomorrowStart.setDate(tomorrowStart.getDate() + 1);
  const weekEnd = new Date(todayStart);
  weekEnd.setDate(weekEnd.getDate() + 7);
  const activeJobs = jobs.filter((job) => job.status === 'PUBLISHED');
  const expiryLimit = new Date(todayStart);
  expiryLimit.setDate(expiryLimit.getDate() + 7);
  const expiringJobs = activeJobs.filter((job) => {
    if (!job.deadline) return false;
    const deadline = new Date(`${job.deadline.slice(0, 10)}T00:00:00`);
    return !Number.isNaN(deadline.getTime()) && deadline >= todayStart && deadline <= expiryLimit;
  }).length;
  const resolvedApplications = applicationsInPeriod.filter((application) =>
    application.status === 'HIRED' || application.status === 'REJECTED',
  );
  const hiredCount = resolvedApplications.filter((application) => application.status === 'HIRED').length;
  const totalApplications = applicationsInPeriod.length;
  const uniqueCandidateCount = new Set(applicationsInPeriod.map((application) => application.candidateId)).size;

  const stageCounts = new Map<string, number>();
  applicationsInPeriod.forEach(({ status }) => {
    stageCounts.set(status, (stageCounts.get(status) ?? 0) + 1);
  });
  const pipelineStages = STAGES.map(({ stage, label, color }) => {
    const count = stageCounts.get(stage) ?? 0;
    return {
      stage,
      label,
      count,
      percentage: totalApplications === 0 ? 0 : Math.round((count / totalApplications) * 1000) / 10,
      color,
    };
  });

  const monthlyTrends = createTrendBuckets(period, now);
  const trendIndex = new Map<string, MonthlyTrend>();
  monthlyTrends.forEach((bucket, index) => {
    const date = period === 'week' || period === 'month'
      ? new Date(periodStart.getFullYear(), periodStart.getMonth(), periodStart.getDate() + index)
      : new Date(
          now.getFullYear(),
          (period === 'quarter' ? Math.floor(now.getMonth() / 3) * 3 : 0) + index,
          1,
        );
    trendIndex.set(period === 'week' || period === 'month' ? dayKey(date) : monthKey(date), bucket);
  });
  applicationsInPeriod.forEach((application) => {
    const date = new Date(application.appliedAt);
    const bucket = trendIndex.get(period === 'week' || period === 'month' ? dayKey(date) : monthKey(date));
    if (bucket) bucket.applications += 1;
  });
  interviewsInPeriod.forEach((interview) => {
    const date = new Date(interview.startTime);
    const bucket = trendIndex.get(period === 'week' || period === 'month' ? dayKey(date) : monthKey(date));
    if (bucket) bucket.interviews += 1;
  });

  const recentCandidates = [...applicationsInPeriod]
    .sort((first, second) => Date.parse(second.appliedAt) - Date.parse(first.appliedAt))
    .slice(0, 5)
    .map((application) => ({
      id: application.id,
      fullName: application.fullName,
      email: application.email,
      phone: application.phone,
      appliedJobTitle: application.jobTitle,
      appliedJobId: application.jobId,
      stage: application.status,
      appliedAt: formatAppliedAt(application.appliedAt),
    }));

  const upcomingInterviews = scheduledInterviews
    .filter((interview) => {
      const startTime = new Date(interview.startTime);
      return !Number.isNaN(startTime.getTime()) && startTime >= now && startTime < weekEnd;
    })
    .sort((first, second) => Date.parse(first.startTime) - Date.parse(second.startTime))
    .slice(0, 4)
    .map((interview) => ({
      id: interview.id,
      applicationId: interview.applicationId,
      candidateName: interview.candidateName,
      candidateEmail: interview.candidateEmail,
      jobTitle: interview.jobTitle,
      title: interview.title,
      interviewType: interview.interviewType,
      meetingUrl: interview.meetingUrl,
      location: interview.location,
      startTime: new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' })
        .format(new Date(interview.startTime)),
      endTime: interview.endTime,
      status: interview.status,
      interviewers: interview.scheduledBy ? [interview.scheduledBy] : [],
    }));

  const dashboardJobs = [...activeJobs]
    .sort((first, second) => second.applicantsCount - first.applicantsCount)
    .slice(0, 4)
    .map((job) => ({
      id: job.id,
      title: job.title,
      status: job.status,
      location: job.location,
      applicantsCount: job.applicantsCount,
      deadline: job.deadline,
    }));

  return {
    summary: {
      totalCandidates: uniqueCandidateCount,
      activeJobs: activeJobs.length,
      expiringJobs,
      interviewsToday: scheduledInterviews.filter((interview) => {
        const startTime = new Date(interview.startTime);
        return startTime >= todayStart && startTime < tomorrowStart;
      }).length,
      interviewsWeek: scheduledInterviews.filter((interview) => {
        const startTime = new Date(interview.startTime);
        return startTime >= todayStart && startTime < weekEnd;
      }).length,
      hireRate: resolvedApplications.length === 0
        ? null
        : Math.round((hiredCount / resolvedApplications.length) * 1000) / 10,
    },
    pipelineStages,
    monthlyTrends,
    recentCandidates,
    upcomingInterviews,
    activeJobs: dashboardJobs,
    applicationsInPeriod,
  };
}

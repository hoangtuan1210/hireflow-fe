'use client';

import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControl,
  Grid,
  MenuItem,
  Select,
} from '@mui/material';
import NextLink from 'next/link';
import { Download, Plus } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import DashboardStatsGrid from '@/features/dashboard/components/DashboardStatsGrid';
import MonthlyApplicationsChart from '@/features/dashboard/components/MonthlyApplicationsChart';
import RecruitmentFunnelChart from '@/features/dashboard/components/RecruitmentFunnelChart';
import RecentApplicationsTable from '@/features/dashboard/components/RecentApplicationsTable';
import UpcomingInterviewsCard from '@/features/dashboard/components/UpcomingInterviewsCard';
import JobStatusSummary from '@/features/dashboard/components/JobStatusSummary';
import QuickActionsCard from '@/features/dashboard/components/QuickActionsCard';
import { buildDashboardData, getDashboardPeriodLabel } from '@/features/dashboard/dashboardData';
import type { DashboardPeriod } from '@/features/dashboard/dashboardData';
import { candidateService, CandidateApiResponse } from '@/services/candidateService';
import { interviewService, InterviewApiResponse } from '@/services/interviewService';
import { jobService, JobApiResponse } from '@/services/jobService';

const PERIOD_OPTIONS: Array<{ value: DashboardPeriod; label: string }> = [
  { value: 'week', label: '7 ngày qua' },
  { value: 'month', label: 'Tháng này' },
  { value: 'quarter', label: 'Quý này' },
  { value: 'year', label: 'Năm nay' },
];

function escapeCsv(value: string): string {
  const spreadsheetSafeValue = /^[\t\r ]*[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${spreadsheetSafeValue.replaceAll('"', '""')}"`;
}

export default function DashboardPage() {
  const [period, setPeriod] = useState<DashboardPeriod>('month');
  const [candidates, setCandidates] = useState<CandidateApiResponse[] | null>(null);
  const [jobs, setJobs] = useState<JobApiResponse[] | null>(null);
  const [interviews, setInterviews] = useState<InterviewApiResponse[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([
      candidateService.getCandidates(),
      jobService.getJobs(),
      interviewService.getInterviews(),
    ])
      .then(([candidateList, jobResponse, interviewList]) => {
        if (!Array.isArray(jobResponse.data)) {
          throw new Error('Dữ liệu tin tuyển dụng không hợp lệ.');
        }
        if (!active) return;
        setCandidates(candidateList);
        setJobs(jobResponse.data);
        setInterviews(interviewList);
      })
      .catch((requestError: unknown) => {
        console.error('Lỗi khi tải dữ liệu tổng quan:', requestError);
        if (!active) return;
        setError(axios.isAxiosError<{ message?: string }>(requestError)
          ? requestError.response?.data?.message ?? 'Không thể tải dữ liệu tổng quan. Vui lòng thử lại.'
          : 'Không thể tải dữ liệu tổng quan. Vui lòng thử lại.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const dashboardData = useMemo(() => {
    if (!candidates || !jobs || !interviews) return null;
    return buildDashboardData(candidates, jobs, interviews, period);
  }, [candidates, jobs, interviews, period]);

  const handleExportReport = () => {
    if (!dashboardData) return;
    const header = ['Tên ứng viên', 'Email', 'Điện thoại', 'Vị trí ứng tuyển', 'Trạng thái', 'Ngày ứng tuyển'];
    const rows = dashboardData.applicationsInPeriod.map((application) => [
      application.fullName,
      application.email,
      application.phone ?? '',
      application.jobTitle,
      application.status,
      new Date(application.appliedAt).toLocaleString('vi-VN'),
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((value) => escapeCsv(value)).join(','))
      .join('\r\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hireflow-ho-so-${period}-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const periodLabel = getDashboardPeriodLabel(period);
  const handleRetry = () => {
    setError(null);
    setLoading(true);
    setReloadKey((key) => key + 1);
  };

  return (
    <Box sx={{ pb: 3 }}>
      <PageHeader
        title="Tổng quan tuyển dụng"
        subtitle="Theo dõi hồ sơ, vị trí tuyển dụng và lịch phỏng vấn của doanh nghiệp"
        breadcrumbs={[
          { label: 'HireFlow', href: '/dashboard' },
          { label: 'Tổng quan' },
        ]}
        actions={
          <>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <Select
                value={period}
                onChange={(event) => setPeriod(event.target.value as DashboardPeriod)}
                inputProps={{ 'aria-label': 'Khoảng thời gian báo cáo' }}
                sx={{
                  bgcolor: '#FFFFFF',
                  borderRadius: 1.5,
                  fontSize: '0.8125rem',
                  height: 32,
                  '& fieldset': { borderColor: '#E4E4E7' },
                  '&:hover fieldset': { borderColor: '#D4D4D8' },
                }}
              >
                {PERIOD_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <Button
              variant="outlined"
              size="small"
              startIcon={<Download size={13} />}
              onClick={handleExportReport}
              disabled={loading || !dashboardData || dashboardData.applicationsInPeriod.length === 0}
              sx={{
                bgcolor: '#FFFFFF',
                borderColor: '#E4E4E7',
                color: '#18181B',
                fontWeight: 500,
                borderRadius: 1.5,
                px: 1.5,
                height: 32,
                fontSize: '0.8125rem',
                '&:hover': { borderColor: '#D4D4D8', bgcolor: '#F4F4F5' },
              }}
            >
              Xuất CSV
            </Button>

            <Button
              component={NextLink}
              href="/jobs/create"
              variant="contained"
              size="small"
              startIcon={<Plus size={13} />}
              sx={{
                bgcolor: '#2563EB',
                color: '#FFFFFF',
                borderRadius: 1.5,
                px: 1.75,
                height: 32,
                fontSize: '0.8125rem',
                fontWeight: 500,
                '&:hover': { bgcolor: '#1D4ED8' },
              }}
            >
              Đăng tin mới
            </Button>
          </>
        }
      />

      {error && (
        <Alert
          severity="error"
          action={<Button color="inherit" size="small" onClick={handleRetry}>Thử lại</Button>}
          sx={{ mb: 2 }}
        >
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
          <CircularProgress size={28} />
        </Box>
      ) : dashboardData ? (
        <>
          <Box sx={{ mb: 2.5 }}>
            <DashboardStatsGrid summary={dashboardData.summary} periodLabel={periodLabel} />
          </Box>

          <Grid container spacing={2} sx={{ mb: 2.5 }}>
            <Grid size={{ xs: 12, lg: 8 }}>
              <MonthlyApplicationsChart data={dashboardData.monthlyTrends} periodLabel={periodLabel} />
            </Grid>
            <Grid size={{ xs: 12, lg: 4 }}>
              <RecruitmentFunnelChart stages={dashboardData.pipelineStages} periodLabel={periodLabel} />
            </Grid>
          </Grid>

          <Grid container spacing={2} sx={{ mb: 2.5 }}>
            <Grid size={{ xs: 12, lg: 8 }}>
              <RecentApplicationsTable candidates={dashboardData.recentCandidates} />
            </Grid>
            <Grid size={{ xs: 12, lg: 4 }}>
              <UpcomingInterviewsCard interviews={dashboardData.upcomingInterviews} />
            </Grid>
          </Grid>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, lg: 7 }}>
              <JobStatusSummary jobs={dashboardData.activeJobs} />
            </Grid>
            <Grid size={{ xs: 12, lg: 5 }}>
              <QuickActionsCard />
            </Grid>
          </Grid>
        </>
      ) : null}
    </Box>
  );
}

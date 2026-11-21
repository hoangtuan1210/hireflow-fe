'use client';

import React, { useState } from 'react';
import {
  Box,
  Grid,
  Button,
  MenuItem,
  Select,
  FormControl,
} from '@mui/material';
import NextLink from 'next/link';
import { Plus, Download } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import DashboardStatsGrid from '@/features/dashboard/components/DashboardStatsGrid';
import MonthlyApplicationsChart from '@/features/dashboard/components/MonthlyApplicationsChart';
import RecruitmentFunnelChart from '@/features/dashboard/components/RecruitmentFunnelChart';
import RecentApplicationsTable from '@/features/dashboard/components/RecentApplicationsTable';
import UpcomingInterviewsCard from '@/features/dashboard/components/UpcomingInterviewsCard';
import JobStatusSummary from '@/features/dashboard/components/JobStatusSummary';
import QuickActionsCard from '@/features/dashboard/components/QuickActionsCard';
import { MOCK_DASHBOARD_DATA } from '@/features/dashboard/mock-data';

export default function DashboardPage() {
  const [period, setPeriod] = useState('month');

  return (
    <Box sx={{ pb: 3 }}>
      {/* Page Header */}
      <PageHeader
        title="Tổng quan tuyển dụng"
        subtitle="Hiệu suất thu hút nhân tài và lịch phỏng vấn doanh nghiệp"
        breadcrumbs={[
          { label: 'HireFlow', href: '/dashboard' },
          { label: 'Tổng quan' },
        ]}
        actions={
          <>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <Select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                sx={{
                  bgcolor: '#FFFFFF',
                  borderRadius: 1.5,
                  fontSize: '0.8125rem',
                  height: 32,
                  '& fieldset': { borderColor: '#E4E4E7' },
                  '&:hover fieldset': { borderColor: '#D4D4D8' },
                }}
              >
                <MenuItem value="week">7 ngày qua</MenuItem>
                <MenuItem value="month">Tháng này</MenuItem>
                <MenuItem value="quarter">Quý 4</MenuItem>
                <MenuItem value="year">Cả năm</MenuItem>
              </Select>
            </FormControl>

            <Button
              variant="outlined"
              size="small"
              startIcon={<Download size={13} />}
              sx={{
                bgcolor: '#FFFFFF',
                borderColor: '#E4E4E7',
                color: '#18181B',
                fontWeight: 500,
                borderRadius: 1.5,
                px: 1.5,
                height: 32,
                fontSize: '0.8125rem',
                '&:hover': {
                  borderColor: '#D4D4D8',
                  bgcolor: '#F4F4F5',
                },
              }}
            >
              Xuất báo cáo
            </Button>

            <Button
              component={NextLink}
              href="/jobs/create"
              variant="contained"
              size="small"
              startIcon={<Plus size={13} />}
              sx={{
                bgcolor: '#18181B',
                color: '#FFFFFF',
                borderRadius: 1.5,
                px: 1.75,
                height: 32,
                fontSize: '0.8125rem',
                fontWeight: 500,
                '&:hover': { bgcolor: '#27272A' },
              }}
            >
              Đăng tin mới
            </Button>
          </>
        }
      />

      {/* Row 1: KPI Stats Grid */}
      <Box sx={{ mb: 2.5 }}>
        <DashboardStatsGrid summary={MOCK_DASHBOARD_DATA.summary} />
      </Box>

      {/* Row 2: Charts (Monthly Trends & Pipeline Funnel) */}
      <Grid container spacing={2} sx={{ mb: 2.5 }}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <MonthlyApplicationsChart data={MOCK_DASHBOARD_DATA.monthlyTrends} />
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <RecruitmentFunnelChart stages={MOCK_DASHBOARD_DATA.pipelineStages} />
        </Grid>
      </Grid>

      {/* Row 3: Recent Applications & Upcoming Interviews */}
      <Grid container spacing={2} sx={{ mb: 2.5 }}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <RecentApplicationsTable candidates={MOCK_DASHBOARD_DATA.recentCandidates} />
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <UpcomingInterviewsCard interviews={MOCK_DASHBOARD_DATA.upcomingInterviews} />
        </Grid>
      </Grid>

      {/* Row 4: Key Active Jobs & Recruiter Quick Actions */}
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <JobStatusSummary jobs={MOCK_DASHBOARD_DATA.activeJobs} />
        </Grid>
        <Grid size={{ xs: 12, lg: 5 }}>
          <QuickActionsCard />
        </Grid>
      </Grid>
    </Box>
  );
}

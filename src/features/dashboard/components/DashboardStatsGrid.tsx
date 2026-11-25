'use client';

import React from 'react';
import { Grid } from '@mui/material';
import { Users, Briefcase, Calendar, Award } from 'lucide-react';
import StatCard from '@/components/common/StatCard';
import { DashboardMetricSummary } from '@/types';

interface DashboardStatsGridProps {
  summary: DashboardMetricSummary;
  periodLabel: string;
}

export const DashboardStatsGrid: React.FC<DashboardStatsGridProps> = React.memo(({ summary, periodLabel }) => {
  return (
    <Grid container spacing={2}>
      {/* 1. Total Candidates */}
      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <StatCard
          title="Ứng viên có hồ sơ"
          value={summary.totalCandidates.toLocaleString('vi-VN')}
          change={summary.candidatesGrowth}
          changePeriod="so với tháng trước"
          subValue={periodLabel}
          icon={<Users size={16} />}
        />
      </Grid>

      {/* 2. Active Jobs */}
      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <StatCard
          title="Tin tuyển dụng đang mở"
          value={summary.activeJobs}
          icon={<Briefcase size={16} />}
          subValue={`${summary.expiringJobs} tin hết hạn trong 7 ngày`}
        />
      </Grid>

      {/* 3. Interviews */}
      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <StatCard
          title="Lịch phỏng vấn hôm nay"
          value={summary.interviewsToday}
          icon={<Calendar size={16} />}
          subValue={`${summary.interviewsWeek} lịch trong 7 ngày`}
        />
      </Grid>

      {/* 4. Hiring Rate */}
      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <StatCard
          title="Tỷ lệ nhận việc"
          value={summary.hireRate === null ? '—' : `${summary.hireRate}%`}
          change={summary.hireRateGrowth}
          changePeriod="so với quý trước"
          subValue="trên hồ sơ đã có kết quả trong kỳ"
          icon={<Award size={16} />}
        />
      </Grid>
    </Grid>
  );
});

DashboardStatsGrid.displayName = 'DashboardStatsGrid';
export default DashboardStatsGrid;

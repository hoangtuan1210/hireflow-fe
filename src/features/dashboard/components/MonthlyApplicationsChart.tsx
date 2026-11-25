'use client';

import React from 'react';
import { Card, CardHeader, CardContent, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { MonthlyTrend } from '@/types';

interface MonthlyApplicationsChartProps {
  data: MonthlyTrend[];
  periodLabel: string;
}

export const MonthlyApplicationsChart: React.FC<MonthlyApplicationsChartProps> = React.memo(({ data, periodLabel }) => {
  const isDark = useTheme().palette.mode === 'dark';
  const chartText = isDark ? '#A1A1AA' : '#71717A';
  const applicationColor = isDark ? '#E4E4E7' : '#18181B';
  const interviewColor = isDark ? '#A1A1AA' : '#71717A';

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardHeader
        title={
          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '0.9375rem', color: '#09090B' }}>
            Xu hướng tuyển dụng
          </Typography>
        }
        subheader={`${periodLabel} — hồ sơ nộp và lịch phỏng vấn`}
        slotProps={{ subheader: { sx: { fontSize: '0.75rem', color: '#71717A' } } }}
        sx={{ p: 2, pb: 0.5 }}
      />

      <CardContent sx={{ flex: 1, minHeight: 280, p: 2, pt: 1 }}>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -24, bottom: 0 }}>
            <defs>
              <linearGradient id="colorApplications" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={applicationColor} stopOpacity={0.12} />
                <stop offset="95%" stopColor={applicationColor} stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="colorInterviews" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={interviewColor} stopOpacity={0.1} />
                <stop offset="95%" stopColor={interviewColor} stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#3F3F46' : '#F4F4F5'} vertical={false} />
            <XAxis
              dataKey="month"
              stroke={chartText}
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: isDark ? '#3F3F46' : '#E4E4E7' }}
            />
            <YAxis
              stroke="#A1A1AA"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: isDark ? '#18181B' : '#FFFFFF',
                borderRadius: '6px',
                border: `1px solid ${isDark ? '#3F3F46' : '#E4E4E7'}`,
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                fontSize: '11px',
                padding: '8px 12px',
                color: isDark ? '#FAFAFA' : '#09090B',
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
              iconType="circle"
              iconSize={8}
            />
            <Area
              type="monotone"
              dataKey="applications"
              name="Hồ sơ nộp"
              stroke={applicationColor}
              strokeWidth={1.5}
              fillOpacity={1}
              fill="url(#colorApplications)"
            />
            <Area
              type="monotone"
              dataKey="interviews"
              name="Phỏng vấn"
              stroke={interviewColor}
              strokeWidth={1.5}
              fillOpacity={1}
              fill="url(#colorInterviews)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
});

MonthlyApplicationsChart.displayName = 'MonthlyApplicationsChart';
export default MonthlyApplicationsChart;

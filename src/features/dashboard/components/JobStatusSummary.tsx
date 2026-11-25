'use client';

import React from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  Box,
  Typography,
  Button,
} from '@mui/material';
import NextLink from 'next/link';
import { ChevronRight } from 'lucide-react';
import StatusChip from '@/components/common/StatusChip';
import type { DashboardJob } from '@/features/dashboard/dashboardData';

interface JobStatusSummaryProps {
  jobs: DashboardJob[];
}

export const JobStatusSummary: React.FC<JobStatusSummaryProps> = React.memo(({ jobs }) => {
  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardHeader
        title={
          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '0.9375rem', color: '#09090B' }}>
            Tin tuyển dụng đang mở
          </Typography>
        }
        subheader="Các vị trí đang tuyển và số hồ sơ đã nhận"
        slotProps={{ subheader: { sx: { fontSize: '0.75rem', color: '#71717A' } } }}
        action={
          <Button
            component={NextLink}
            href="/jobs"
            size="small"
            endIcon={<ChevronRight size={13} />}
            sx={{
              fontWeight: 500,
              fontSize: '0.75rem',
              color: '#71717A',
              '&:hover': { color: '#09090B', bgcolor: 'transparent' },
            }}
          >
            Tất cả tin
          </Button>
        }
        sx={{ p: 2, pb: 1 }}
      />

      <CardContent sx={{ flex: 1, p: 2, pt: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {jobs.length === 0 && (
          <Typography variant="body2" sx={{ color: '#71717A', textAlign: 'center', py: 4 }}>
            Chưa có tin tuyển dụng đang mở.
          </Typography>
        )}
        {jobs.map((job) => {
          return (
            <Box
              key={job.id}
              sx={{
                p: 1.5,
                borderRadius: 1.5,
                bgcolor: (theme) => theme.palette.background.default,
                border: '1px solid',
                borderColor: 'divider',
                transition: 'border-color 0.15s ease',
                '&:hover': { borderColor: '#D4D4D8' },
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 500, color: '#09090B', fontSize: '0.8125rem' }}>
                    {job.title}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#71717A', fontSize: '0.6875rem' }}>
                    {job.location || 'Chưa có địa điểm'}
                  </Typography>
                </Box>
                <StatusChip status={job.status} size="small" />
              </Box>

              <Typography variant="caption" sx={{ mt: 1, color: '#71717A', fontSize: '0.6875rem' }}>
                {job.applicantsCount} hồ sơ
                {job.deadline
                  ? ` • Hạn nộp ${new Intl.DateTimeFormat('vi-VN').format(new Date(`${job.deadline.slice(0, 10)}T00:00:00`))}`
                  : ''}
              </Typography>
            </Box>
          );
        })}
      </CardContent>
    </Card>
  );
});

JobStatusSummary.displayName = 'JobStatusSummary';
export default JobStatusSummary;

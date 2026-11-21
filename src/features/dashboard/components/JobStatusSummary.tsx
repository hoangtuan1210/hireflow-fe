'use client';

import React from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  Box,
  Typography,
  LinearProgress,
  Button,
} from '@mui/material';
import NextLink from 'next/link';
import { ChevronRight } from 'lucide-react';
import StatusChip from '@/components/common/StatusChip';
import { Job } from '@/types';

interface JobStatusSummaryProps {
  jobs: Job[];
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
        subheader="Số lượng hồ sơ đã thu hút theo từng vị trí"
        subheaderTypographyProps={{ fontSize: '0.75rem', color: '#71717A' }}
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
        {jobs.map((job) => {
          const targetApplicants = 50;
          const progressPercent = Math.min(Math.round((job.applicantsCount / targetApplicants) * 100), 100);

          return (
            <Box
              key={job.id}
              sx={{
                p: 1.5,
                borderRadius: 1.5,
                bgcolor: '#FAFAFA',
                border: '1px solid #E4E4E7',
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
                    {job.department} • {job.location}
                  </Typography>
                </Box>
                <StatusChip status={job.status} size="small" />
              </Box>

              <Box sx={{ mt: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                  <Typography variant="caption" sx={{ color: '#71717A', fontSize: '0.6875rem' }}>
                    {job.applicantsCount} / {targetApplicants} hồ sơ
                  </Typography>
                  <Typography variant="caption" sx={{ fontWeight: 600, color: '#09090B', fontSize: '0.6875rem' }}>
                    {progressPercent}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={progressPercent}
                  sx={{
                    height: 4,
                    borderRadius: 2,
                    bgcolor: '#E4E4E7',
                    '& .MuiLinearProgress-bar': {
                      bgcolor: '#18181B',
                      borderRadius: 2,
                    },
                  }}
                />
              </Box>
            </Box>
          );
        })}
      </CardContent>
    </Card>
  );
});

JobStatusSummary.displayName = 'JobStatusSummary';
export default JobStatusSummary;

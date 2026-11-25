'use client';

import React from 'react';
import { Card, CardHeader, CardContent, Box, Typography, LinearProgress } from '@mui/material';
import { PipelineStageMetric } from '@/types';

interface RecruitmentFunnelChartProps {
  stages: PipelineStageMetric[];
  periodLabel: string;
}

export const RecruitmentFunnelChart: React.FC<RecruitmentFunnelChartProps> = React.memo(({ stages, periodLabel }) => {
  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardHeader
        title={
          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '0.9375rem', color: '#09090B' }}>
            Phễu tuyển dụng
          </Typography>
        }
        subheader={`Phân bổ hồ sơ theo trạng thái • ${periodLabel}`}
        slotProps={{ subheader: { sx: { fontSize: '0.75rem', color: '#71717A' } } }}
        sx={{ p: 2, pb: 0.5 }}
      />

      <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-around', p: 2, pt: 1 }}>
        {stages.filter((stage) => stage.count > 0).length === 0 ? (
          <Typography variant="body2" sx={{ color: '#71717A', textAlign: 'center', py: 4 }}>
            Chưa có hồ sơ trong khoảng thời gian này.
          </Typography>
        ) : stages.filter((stage) => stage.count > 0).map((stage) => {
          return (
            <Box key={stage.stage} sx={{ my: 0.85 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.8125rem', color: '#27272A' }}>
                  {stage.label}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8125rem', color: '#09090B' }}>
                    {stage.count}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      color: '#71717A',
                      fontSize: '0.6875rem',
                      fontWeight: 500,
                    }}
                  >
                    {stage.percentage}%
                  </Typography>
                </Box>
              </Box>

              <LinearProgress
                variant="determinate"
                value={stage.percentage}
                sx={{
                  height: 4,
                  borderRadius: 2,
                  bgcolor: '#F4F4F5',
                  '& .MuiLinearProgress-bar': {
                    bgcolor: '#27272A',
                    borderRadius: 2,
                  },
                }}
              />
            </Box>
          );
        })}
      </CardContent>
    </Card>
  );
});

RecruitmentFunnelChart.displayName = 'RecruitmentFunnelChart';
export default RecruitmentFunnelChart;

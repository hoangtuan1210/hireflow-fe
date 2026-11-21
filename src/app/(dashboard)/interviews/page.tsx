'use client';

import React from 'react';
import {
  Box,
  Card,
  Typography,
  Button,
  Grid,
  Avatar,
} from '@mui/material';
import { Plus, ArrowUpRight } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import { MOCK_DASHBOARD_DATA } from '@/features/dashboard/mock-data';

export default function InterviewsPage() {
  const interviews = MOCK_DASHBOARD_DATA.upcomingInterviews;

  return (
    <Box sx={{ pb: 3 }}>
      <PageHeader
        title="Lịch phỏng vấn"
        subtitle="Quản lý và điều phối các phiên phỏng vấn"
        breadcrumbs={[
          { label: 'HireFlow', href: '/dashboard' },
          { label: 'Lịch phỏng vấn' },
        ]}
        actions={
          <Button
            variant="contained"
            startIcon={<Plus size={14} />}
            sx={{
              bgcolor: '#18181B',
              color: '#FFFFFF',
              fontWeight: 500,
              borderRadius: 1.5,
              '&:hover': { bgcolor: '#27272A' },
            }}
          >
            Lên lịch mới
          </Button>
        }
      />

      <Grid container spacing={2}>
        {interviews.map((item) => (
          <Grid key={item.id} size={{ xs: 12, md: 6, lg: 4 }}>
            <Card sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                    <Avatar src={item.candidateAvatar} alt={item.candidateName} sx={{ width: 32, height: 32 }} />
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#09090B', fontSize: '0.8125rem' }}>
                        {item.candidateName}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#71717A', fontSize: '0.6875rem' }}>
                        {item.jobTitle}
                      </Typography>
                    </Box>
                  </Box>

                  <Typography
                    variant="caption"
                    sx={{
                      fontFamily: 'monospace',
                      fontWeight: 500,
                      fontSize: '0.6875rem',
                      bgcolor: '#F4F4F5',
                      px: 0.75,
                      py: 0.25,
                      borderRadius: 1,
                      color: '#27272A',
                    }}
                  >
                    {item.startTime}
                  </Typography>
                </Box>

                <Typography variant="body2" sx={{ color: '#3F3F46', fontSize: '0.8125rem', mb: 1, fontWeight: 500 }}>
                  {item.title}
                </Typography>

                <Typography variant="caption" sx={{ color: '#71717A', display: 'block', mb: 1.5 }}>
                  Hình thức: {item.interviewType === 'ONLINE' ? 'Trực tuyến (Google Meet)' : item.location}
                </Typography>

                <Typography variant="caption" sx={{ color: '#A1A1AA', display: 'block', mb: 2 }}>
                  Hội đồng: {item.interviewers.join(', ')}
                </Typography>
              </Box>

              {item.meetingUrl ? (
                <Button
                  variant="outlined"
                  size="small"
                  fullWidth
                  href={item.meetingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  endIcon={<ArrowUpRight size={13} />}
                  sx={{
                    borderRadius: 1.5,
                    fontSize: '0.75rem',
                    color: '#18181B',
                    borderColor: '#E4E4E7',
                  }}
                >
                  Tham gia phòng họp
                </Button>
              ) : (
                <Button variant="outlined" size="small" fullWidth sx={{ borderRadius: 1.5, fontSize: '0.75rem', color: '#71717A', borderColor: '#E4E4E7' }}>
                  Chi tiết địa điểm
                </Button>
              )}
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

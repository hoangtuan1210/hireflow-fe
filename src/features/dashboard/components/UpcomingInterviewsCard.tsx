'use client';

import React from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  Box,
  Typography,
  Avatar,
  Button,
  Divider,
} from '@mui/material';
import NextLink from 'next/link';
import { ChevronRight, ArrowUpRight } from 'lucide-react';
import { Interview } from '@/types';

interface UpcomingInterviewsCardProps {
  interviews: Interview[];
}

export const UpcomingInterviewsCard: React.FC<UpcomingInterviewsCardProps> = React.memo(({ interviews }) => {
  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardHeader
        title={
          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '0.9375rem', color: '#09090B' }}>
            Lịch phỏng vấn
          </Typography>
        }
        subheader="Lịch sắp diễn ra trong 7 ngày tới"
        slotProps={{ subheader: { sx: { fontSize: '0.75rem', color: '#71717A' } } }}
        action={
          <Button
            component={NextLink}
            href="/interviews"
            size="small"
            endIcon={<ChevronRight size={13} />}
            sx={{
              fontWeight: 500,
              fontSize: '0.75rem',
              color: '#71717A',
              '&:hover': { color: '#09090B', bgcolor: 'transparent' },
            }}
          >
            Lịch
          </Button>
        }
        sx={{ p: 2, pb: 1 }}
      />

      <CardContent sx={{ flex: 1, p: 2, pt: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {interviews.length === 0 && (
          <Typography variant="body2" sx={{ color: '#71717A', textAlign: 'center', py: 4 }}>
            Chưa có lịch phỏng vấn trong 7 ngày tới.
          </Typography>
        )}
        {interviews.map((item, idx) => (
          <Box key={item.id}>
            <Box
              sx={{
                p: 1.5,
                borderRadius: 1.5,
                bgcolor: (theme) => theme.palette.background.default,
                border: '1px solid',
                borderColor: 'divider',
                transition: 'border-color 0.15s ease',
                '&:hover': {
                  borderColor: '#D4D4D8',
                },
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Avatar
                    src={item.candidateAvatar}
                    alt={item.candidateName}
                    sx={{ width: 26, height: 26 }}
                  >
                    {item.candidateName.slice(0, 1).toUpperCase()}
                  </Avatar>
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 500, color: '#09090B', fontSize: '0.8125rem' }}>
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
                    bgcolor: 'action.hover',
                    px: 0.75,
                    py: 0.25,
                    borderRadius: 1,
                    color: '#27272A',
                  }}
                >
                  {item.startTime}
                </Typography>
              </Box>

              <Typography variant="body2" sx={{ color: '#52525B', fontSize: '0.75rem', mb: 1 }}>
                {item.title}
              </Typography>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="caption" sx={{ color: '#A1A1AA', fontSize: '0.6875rem' }}>
                  PV: {item.interviewers[0] || 'Chưa phân công'}
                </Typography>

                {item.meetingUrl && (
                  <Button
                    size="small"
                    href={item.meetingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    endIcon={<ArrowUpRight size={12} />}
                    sx={{
                      fontSize: '0.6875rem',
                      p: 0,
                      minWidth: 0,
                      fontWeight: 500,
                      color: '#18181B',
                      '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' },
                    }}
                  >
                    Vào phòng
                  </Button>
                )}
              </Box>
            </Box>

            {idx < interviews.length - 1 && <Divider sx={{ my: 1, borderColor: '#F4F4F5' }} />}
          </Box>
        ))}
      </CardContent>
    </Card>
  );
});

UpcomingInterviewsCard.displayName = 'UpcomingInterviewsCard';
export default UpcomingInterviewsCard;

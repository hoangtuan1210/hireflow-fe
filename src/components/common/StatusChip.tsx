'use client';

import React from 'react';
import { Box, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { ApplicationStage, JobStatus, InterviewStatus } from '@/types';

type AllStatus = ApplicationStage | JobStatus | InterviewStatus | string;

interface StatusMeta {
  label: string;
  dotColor: string;
}

const STATUS_CONFIG: Record<string, StatusMeta> = {
  // Application Stages
  APPLIED: { label: 'Mới nộp', dotColor: '#71717A' },
  SCREENING: { label: 'Sơ loại CV', dotColor: '#D97706' },
  SHORTLISTED: { label: 'Đạt yêu cầu', dotColor: '#2563EB' },
  INTERVIEW: { label: 'Phỏng vấn', dotColor: '#7C3AED' },
  OFFERED: { label: 'Đề nghị việc', dotColor: '#059669' },
  HIRED: { label: 'Đã nhận việc', dotColor: '#16A34A' },
  REJECTED: { label: 'Từ chối', dotColor: '#DC2626' },
  WITHDRAWN: { label: 'Đã rút đơn', dotColor: '#A1A1AA' },

  // Job Statuses
  PUBLISHED: { label: 'Đang mở', dotColor: '#16A34A' },
  DRAFT: { label: 'Bản nháp', dotColor: '#A1A1AA' },
  CLOSED: { label: 'Đã đóng', dotColor: '#DC2626' },
  ARCHIVED: { label: 'Lưu trữ', dotColor: '#71717A' },

  // Interview Statuses
  SCHEDULED: { label: 'Sắp tới', dotColor: '#2563EB' },
  COMPLETED: { label: 'Đã xong', dotColor: '#16A34A' },
  CANCELLED: { label: 'Đã hủy', dotColor: '#A1A1AA' },
};

interface StatusChipProps {
  status: AllStatus;
  size?: 'small' | 'medium';
}

export const StatusChip: React.FC<StatusChipProps> = ({ status, size = 'small' }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const config = STATUS_CONFIG[status] || {
    label: status,
    dotColor: '#71717A',
  };

  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        px: size === 'small' ? 1 : 1.25,
        py: size === 'small' ? 0.35 : 0.5,
        borderRadius: '5px',
        bgcolor: isDark ? '#27272A' : '#F4F4F5',
        border: `1px solid ${isDark ? '#3F3F46' : '#E4E4E7'}`,
        color: theme.palette.text.primary,
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}
    >
      <Box
        component="span"
        sx={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          bgcolor: config.dotColor,
          flexShrink: 0,
        }}
      />
      <Typography
        component="span"
        sx={{
          fontSize: size === 'small' ? '0.75rem' : '0.8125rem',
          fontWeight: 500,
          color: theme.palette.text.primary,
        }}
      >
        {config.label}
      </Typography>
    </Box>
  );
};

export default StatusChip;

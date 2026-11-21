'use client';

import {
  Box,
  Typography,
  Button,
  Paper,
  Divider,
} from '@mui/material';
import NextLink from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function HomePage() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#FAFAFA',
        p: 2,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          p: { xs: 4, sm: 5 },
          borderRadius: 2.5,
          maxWidth: 520,
          width: '100%',
          border: '1px solid #E4E4E7',
          backgroundColor: '#FFFFFF',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: 1.5,
              bgcolor: '#18181B',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '1rem',
            }}
          >
            H
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#09090B', letterSpacing: '-0.02em', lineHeight: 1 }}>
              HireFlow
            </Typography>
            <Typography variant="caption" sx={{ color: '#71717A', fontSize: '0.6875rem' }}>
              Recruitment ATS
            </Typography>
          </Box>
        </Box>

        <Typography variant="h5" sx={{ fontWeight: 600, color: '#09090B', letterSpacing: '-0.025em', mb: 1 }}>
          Hệ thống quản lý tuyển dụng tinh giản
        </Typography>

        <Typography variant="body2" sx={{ color: '#71717A', mb: 3, lineHeight: 1.6 }}>
          Nền tảng tinh giản quy trình tuyển dụng nhân tài, theo dõi phễu ứng tuyển, đánh giá hồ sơ và quản lý lịch phỏng vấn tập trung.
        </Typography>

        <Divider sx={{ mb: 3 }} />

        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            component={NextLink}
            href="/dashboard"
            variant="contained"
            endIcon={<ArrowRight size={15} />}
            sx={{
              bgcolor: '#18181B',
              color: '#FFFFFF',
              fontWeight: 500,
              px: 2.5,
              py: 1,
              borderRadius: 1.5,
              '&:hover': { bgcolor: '#27272A' },
            }}
          >
            Bảng điều khiển
          </Button> 

          <Button
            component={NextLink}
            href="/jobs"
            variant="outlined"
            sx={{
              color: '#18181B',
              borderColor: '#E4E4E7',
              fontWeight: 500,
              px: 2,
              borderRadius: 1.5,
              '&:hover': { bgcolor: '#F4F4F5', borderColor: '#D4D4D8' },
            }}
          >
            Xem tin tuyển dụng
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}

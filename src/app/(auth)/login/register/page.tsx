'use client';

import React from 'react';
import { Box, Paper, Typography, TextField, Button, Link as MuiLink } from '@mui/material';
import NextLink from 'next/link';

export default function RegisterPage() {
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
      <Paper sx={{ p: 4, maxWidth: 400, width: '100%', borderRadius: 2, border: '1px solid #E4E4E7' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 3 }}>
          <Box
            sx={{
              width: 30,
              height: 30,
              borderRadius: 1.5,
              bgcolor: '#18181B',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '0.875rem',
            }}
          >
            H
          </Box>
          <Box>
            <Typography variant="body1" sx={{ fontWeight: 600, color: '#09090B', letterSpacing: '-0.02em', lineHeight: 1 }}>
              HireFlow
            </Typography>
            <Typography variant="caption" sx={{ color: '#71717A', fontSize: '0.6875rem' }}>
              Recruitment ATS
            </Typography>
          </Box>
        </Box>

        <Typography variant="h5" sx={{ fontWeight: 600, mb: 0.5, letterSpacing: '-0.02em' }}>
          Tạo tài khoản
        </Typography>
        <Typography variant="body2" sx={{ color: '#71717A', mb: 3 }}>
          Bắt đầu thiết lập quy trình tuyển dụng
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            label="Họ và tên"
            fullWidth
            size="small"
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 1.5, '& fieldset': { borderColor: '#E4E4E7' } } }}
          />
          <TextField
            label="Email doanh nghiệp"
            type="email"
            fullWidth
            size="small"
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 1.5, '& fieldset': { borderColor: '#E4E4E7' } } }}
          />
          <TextField
            label="Tên tổ chức"
            fullWidth
            size="small"
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 1.5, '& fieldset': { borderColor: '#E4E4E7' } } }}
          />
          <TextField
            label="Mật khẩu"
            type="password"
            fullWidth
            size="small"
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 1.5, '& fieldset': { borderColor: '#E4E4E7' } } }}
          />
          <Button
            component={NextLink}
            href="/dashboard"
            variant="contained"
            fullWidth
            sx={{
              mt: 1,
              fontWeight: 500,
              borderRadius: 1.5,
              py: 1,
              bgcolor: '#18181B',
              color: '#FFFFFF',
              '&:hover': { bgcolor: '#27272A' },
            }}
          >
            Đăng ký và bắt đầu
          </Button>
        </Box>

        <Box sx={{ mt: 3, textAlign: 'center' }}>
          <MuiLink component={NextLink} href="/login" variant="caption" underline="none" sx={{ color: '#71717A', '&:hover': { color: '#09090B' } }}>
            Đã có tài khoản? Đăng nhập
          </MuiLink>
        </Box>
      </Paper>
    </Box>
  );
}

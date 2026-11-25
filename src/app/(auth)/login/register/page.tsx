'use client';

import React, { FormEvent, useState } from 'react';
import { Alert, Box, Paper, Typography, TextField, Button, Link as MuiLink, CircularProgress } from '@mui/material';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import {
  authService,
  getAuthErrorMessage,
  isDashboardAdmin,
  saveAuthSession,
} from '@/services/authService';

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!fullName.trim() || !organizationName.trim()) {
      setError('Vui lòng nhập họ tên và tên tổ chức.');
      return;
    }
    if (password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    setLoading(true);
    try {
      const session = await authService.register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        organizationName: organizationName.trim(),
      });
      if (!isDashboardAdmin(session.user.role)) {
        setError('Không thể cấp quyền quản trị cho tài khoản này. Vui lòng liên hệ quản trị viên.');
        return;
      }

      saveAuthSession(session);
      router.replace('/dashboard');
    } catch (requestError: unknown) {
      setError(getAuthErrorMessage(requestError, 'Đăng ký thất bại. Vui lòng thử lại.'));
    } finally {
      setLoading(false);
    }
  };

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

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            label="Họ và tên"
            fullWidth
            size="small"
            autoComplete="name"
            required
            slotProps={{ htmlInput: { maxLength: 150 } }}
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 1.5, '& fieldset': { borderColor: '#E4E4E7' } } }}
          />
          <TextField
            label="Email doanh nghiệp"
            type="email"
            fullWidth
            size="small"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 1.5, '& fieldset': { borderColor: '#E4E4E7' } } }}
          />
          <TextField
            label="Tên tổ chức"
            fullWidth
            size="small"
            required
            slotProps={{ htmlInput: { maxLength: 200 } }}
            value={organizationName}
            onChange={(event) => setOrganizationName(event.target.value)}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 1.5, '& fieldset': { borderColor: '#E4E4E7' } } }}
          />
          <TextField
            label="Mật khẩu"
            type="password"
            fullWidth
            size="small"
            autoComplete="new-password"
            required
            slotProps={{ htmlInput: { minLength: 6, maxLength: 50 } }}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 1.5, '& fieldset': { borderColor: '#E4E4E7' } } }}
          />
          <TextField
            label="Xác nhận mật khẩu"
            type="password"
            fullWidth
            size="small"
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 1.5, '& fieldset': { borderColor: '#E4E4E7' } } }}
          />
          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={loading}
            startIcon={loading ? <CircularProgress size={16} color="inherit" /> : undefined}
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
            {loading ? 'Đang tạo tài khoản...' : 'Đăng ký và bắt đầu'}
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

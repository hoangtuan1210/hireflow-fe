'use client';

import { FormEvent, useState } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Link as MuiLink,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import CandidateAuthLayout from '@/components/candidate/CandidateAuthLayout';
import { authService, getAuthErrorMessage } from '@/services/authService';

export default function CandidateRegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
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
      const account = await authService.registerCandidate({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
      });
      router.replace(`/candidate/verify?email=${encodeURIComponent(account.email)}`);
    } catch (requestError: unknown) {
      setError(getAuthErrorMessage(requestError, 'Không thể tạo tài khoản. Vui lòng thử lại.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <CandidateAuthLayout>
      <Paper elevation={0} sx={{ p: { xs: 3, sm: 4 }, width: '100%', border: '1px solid #DBEAFE', borderRadius: 3, boxShadow: '0 20px 55px rgba(15,23,42,0.07)' }}>
        <Typography component="h1" sx={{ fontSize: '1.65rem', fontWeight: 800, letterSpacing: '-0.04em', color: '#172554' }}>
          Tạo tài khoản ứng viên
        </Typography>
        <Typography sx={{ mt: 0.75, mb: 3, color: '#64748B' }}>
          Xác minh email để xem các hồ sơ đã ứng tuyển và lưu việc làm.
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}
        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'grid', gap: 2 }}>
          <TextField
            label="Họ và tên"
            required
            autoComplete="name"
            slotProps={{ htmlInput: { maxLength: 150 } }}
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
          />
          <TextField
            label="Email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <TextField
            label="Mật khẩu"
            type="password"
            required
            autoComplete="new-password"
            slotProps={{ htmlInput: { minLength: 6, maxLength: 50 } }}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <TextField
            label="Nhập lại mật khẩu"
            type="password"
            required
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={16} color="inherit" /> : undefined}
            sx={{ mt: 0.5, py: 1.15, bgcolor: '#2563EB', borderRadius: 2, fontWeight: 700, '&:hover': { bgcolor: '#1D4ED8' } }}
          >
            {loading ? 'Đang tạo tài khoản...' : 'Đăng ký'}
          </Button>
        </Box>
        <Typography variant="body2" sx={{ mt: 2.5, textAlign: 'center', color: '#64748B' }}>
          Đã có tài khoản?{' '}
          <MuiLink component={NextLink} href="/candidate/login" underline="hover" sx={{ color: '#1D4ED8', fontWeight: 700 }}>
            Đăng nhập
          </MuiLink>
        </Typography>
      </Paper>
    </CandidateAuthLayout>
  );
}

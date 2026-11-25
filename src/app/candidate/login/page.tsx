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
import {
  authService,
  clearAuthSession,
  getAuthErrorMessage,
  isCandidateAccount,
  saveAuthSession,
} from '@/services/authService';

export default function CandidateLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const session = await authService.login(email.trim(), password);
      if (!isCandidateAccount(session.user.role)) {
        clearAuthSession();
        setError('Đây là tài khoản nhà tuyển dụng. Vui lòng đăng nhập từ trang dành cho nhà tuyển dụng.');
        return;
      }

      saveAuthSession(session);
      router.replace('/');
    } catch (requestError: unknown) {
      setError(getAuthErrorMessage(requestError, 'Đăng nhập thất bại. Vui lòng thử lại.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <CandidateAuthLayout>
      <Paper elevation={0} sx={{ p: { xs: 3, sm: 4 }, width: '100%', border: '1px solid #DBEAFE', borderRadius: 3, boxShadow: '0 20px 55px rgba(15,23,42,0.07)' }}>
        <Typography component="h1" sx={{ fontSize: '1.65rem', fontWeight: 800, letterSpacing: '-0.04em', color: '#172554' }}>
          Đăng nhập ứng viên
        </Typography>
        <Typography sx={{ mt: 0.75, mb: 3, color: '#64748B' }}>
          Theo dõi hồ sơ, nhận cập nhật và lưu việc làm yêu thích.
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}
        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'grid', gap: 2 }}>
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
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={16} color="inherit" /> : undefined}
            sx={{ mt: 0.5, py: 1.15, bgcolor: '#2563EB', borderRadius: 2, fontWeight: 700, '&:hover': { bgcolor: '#1D4ED8' } }}
          >
            {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </Button>
        </Box>
        <Typography variant="body2" sx={{ mt: 2.5, textAlign: 'center', color: '#64748B' }}>
          Chưa có tài khoản?{' '}
          <MuiLink component={NextLink} href="/candidate/register" underline="hover" sx={{ color: '#1D4ED8', fontWeight: 700 }}>
            Đăng ký ứng viên
          </MuiLink>
        </Typography>
        <Typography variant="body2" sx={{ mt: 1.5, textAlign: 'center' }}>
          <MuiLink component={NextLink} href="/candidate/verify" underline="hover" sx={{ color: '#64748B' }}>
            Chưa nhận được email xác minh?
          </MuiLink>
        </Typography>
      </Paper>
    </CandidateAuthLayout>
  );
}

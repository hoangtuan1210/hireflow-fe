'use client';

import { FormEvent, useState } from 'react';
import NextLink from 'next/link';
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

export default function CandidateVerifyPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [sending, setSending] = useState(false);

  const handleVerify = async () => {
    const token = new URLSearchParams(window.location.search).get('token');
    if (!token) {
      setError('Không tìm thấy mã xác minh trong liên kết. Bạn có thể yêu cầu gửi lại email bên dưới.');
      return;
    }

    setError(null);
    setVerifying(true);
    try {
      await authService.verifyCandidateEmail(token);
      setMessage('Email đã được xác minh. Bạn có thể đăng nhập tài khoản ứng viên.');
    } catch (requestError: unknown) {
      setError(getAuthErrorMessage(requestError, 'Liên kết xác minh không hợp lệ hoặc đã hết hạn.'));
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setSending(true);
    try {
      await authService.resendCandidateVerification(email.trim());
      setMessage('Nếu email có tài khoản chưa xác minh, liên kết mới sẽ được gửi trong ít phút.');
    } catch (requestError: unknown) {
      setError(getAuthErrorMessage(requestError, 'Không thể gửi email. Vui lòng thử lại sau.'));
    } finally {
      setSending(false);
    }
  };

  return (
    <CandidateAuthLayout>
      <Paper elevation={0} sx={{ p: { xs: 3, sm: 4 }, width: '100%', border: '1px solid #DBEAFE', borderRadius: 3, boxShadow: '0 20px 55px rgba(15,23,42,0.07)' }}>
        <Typography component="h1" sx={{ fontSize: '1.65rem', fontWeight: 800, color: '#172554' }}>
          Xác minh email
        </Typography>
        <Typography sx={{ mt: 0.75, mb: 2.5, color: '#64748B' }}>
          Xác minh địa chỉ email để bảo vệ lịch sử ứng tuyển của bạn.
        </Typography>

        {message && <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }}>{message}</Alert>}
        {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}

        <Button
          fullWidth
          variant="contained"
          disabled={verifying || Boolean(message)}
          onClick={handleVerify}
          startIcon={verifying ? <CircularProgress size={16} color="inherit" /> : undefined}
          sx={{ mb: 3, py: 1.1, bgcolor: '#2563EB', borderRadius: 2, fontWeight: 700, '&:hover': { bgcolor: '#1D4ED8' } }}
        >
          {verifying ? 'Đang xác minh...' : 'Xác minh email'}
        </Button>

        <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 700, color: '#1E3A8A' }}>Gửi lại liên kết xác minh</Typography>
        <Box component="form" onSubmit={handleResend} sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1 }}>
          <TextField
            label="Email đăng ký"
            type="email"
            required
            fullWidth
            size="small"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <Button type="submit" variant="outlined" disabled={sending} sx={{ flexShrink: 0, borderColor: '#BFDBFE', color: '#1E40AF', textTransform: 'none' }}>
            {sending ? 'Đang gửi...' : 'Gửi lại'}
          </Button>
        </Box>
        <Typography variant="body2" sx={{ mt: 2.5, textAlign: 'center' }}>
          <MuiLink component={NextLink} href="/candidate/login" underline="hover" sx={{ color: '#1D4ED8', fontWeight: 700 }}>
            Quay lại đăng nhập
          </MuiLink>
        </Typography>
      </Paper>
    </CandidateAuthLayout>
  );
}

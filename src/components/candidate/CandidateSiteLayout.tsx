'use client';

import type { ReactNode } from 'react';
import NextLink from 'next/link';
import { Avatar, Box, Container, Divider, Grid, Stack, Typography } from '@mui/material';
import CandidateNavigation from '@/components/candidate/CandidateNavigation';

export default function CandidateSiteLayout({ children }: { children: ReactNode }) {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: '#F8FAFC', color: '#1E293B' }}>
      <Box
        component="header"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          bgcolor: 'rgba(255,255,255,0.96)',
          borderBottom: '1px solid #E2E8F0',
          backdropFilter: 'blur(12px)',
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ minHeight: 72, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
            <Box component={NextLink} href="/" sx={{ display: 'flex', alignItems: 'center', gap: 1.25, textDecoration: 'none' }}>
              <Avatar variant="square" sx={{ width: 38, height: 38, bgcolor: '#2563EB', fontWeight: 800, boxShadow: '0 5px 12px rgba(37,99,235,0.2)' }}>
                H
              </Avatar>
              <Box>
                <Typography sx={{ fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1.1, color: '#172554' }}>
                  HireFlow
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748B', fontSize: '0.68rem', letterSpacing: '0.08em' }}>
                  CAREERS
                </Typography>
              </Box>
            </Box>
            <CandidateNavigation />
          </Box>
        </Container>
      </Box>

      <Box sx={{ flex: 1 }}>{children}</Box>

      <Box component="footer" sx={{ borderTop: '1px solid #E2E8F0', bgcolor: '#FFFFFF' }}>
        <Container maxWidth="lg">
          <Grid container spacing={{ xs: 3, md: 5 }} sx={{ py: { xs: 4, md: 5 } }}>
            <Grid size={{ xs: 12, md: 5 }}>
              <Box component={NextLink} href="/" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25, textDecoration: 'none' }}>
                <Avatar variant="square" sx={{ width: 38, height: 38, bgcolor: '#2563EB', fontWeight: 800 }}>H</Avatar>
                <Box>
                  <Typography sx={{ fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1.1, color: '#172554' }}>
                    HireFlow
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#64748B', fontSize: '0.68rem', letterSpacing: '0.08em' }}>
                    CAREERS
                  </Typography>
                </Box>
              </Box>
              <Typography variant="body2" sx={{ mt: 1.5, maxWidth: 360, color: '#64748B', lineHeight: 1.7 }}>
                Kết nối ứng viên với cơ hội nghề nghiệp phù hợp, từ tìm việc đến theo dõi hồ sơ.
              </Typography>
            </Grid>
            <Grid size={{ xs: 6, md: 2.5 }}>
              <Typography sx={{ mb: 1.25, fontWeight: 750, color: '#172554' }}>Khám phá</Typography>
              <Stack spacing={0.75}>
                <Box component={NextLink} href="/careers/jobs" sx={{ color: '#64748B', textDecoration: 'none', '&:hover': { color: '#1D4ED8' } }}>
                  Tìm việc làm
                </Box>
                <Box component={NextLink} href="/#jobs" sx={{ color: '#64748B', textDecoration: 'none', '&:hover': { color: '#1D4ED8' } }}>
                  Việc làm mới nhất
                </Box>
                <Box component={NextLink} href="/#career-guides" sx={{ color: '#64748B', textDecoration: 'none', '&:hover': { color: '#1D4ED8' } }}>
                  Cẩm nang nghề nghiệp
                </Box>
              </Stack>
            </Grid>
            <Grid size={{ xs: 6, md: 2.25 }}>
              <Typography sx={{ mb: 1.25, fontWeight: 750, color: '#172554' }}>Ứng viên</Typography>
              <Stack spacing={0.75}>
                <Box component={NextLink} href="/candidate/login" sx={{ color: '#64748B', textDecoration: 'none', '&:hover': { color: '#1D4ED8' } }}>
                  Đăng nhập
                </Box>
                <Box component={NextLink} href="/candidate/register" sx={{ color: '#64748B', textDecoration: 'none', '&:hover': { color: '#1D4ED8' } }}>
                  Tạo tài khoản
                </Box>
                <Box component={NextLink} href="/candidate/dashboard?tab=applications" sx={{ color: '#64748B', textDecoration: 'none', '&:hover': { color: '#1D4ED8' } }}>
                  Hồ sơ ứng tuyển
                </Box>
              </Stack>
            </Grid>
            <Grid size={{ xs: 12, md: 2.25 }}>
              <Typography sx={{ mb: 1.25, fontWeight: 750, color: '#172554' }}>Nhà tuyển dụng</Typography>
              <Box component={NextLink} href="/login" sx={{ color: '#64748B', textDecoration: 'none', '&:hover': { color: '#1D4ED8' } }}>
                Đăng nhập nhà tuyển dụng
              </Box>
            </Grid>
          </Grid>
          <Divider sx={{ borderColor: '#E2E8F0' }} />
          <Box sx={{ py: 2, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', gap: 0.75 }}>
            <Typography variant="caption" sx={{ color: '#64748B' }}>
              © HireFlow. Kết nối nhân tài với cơ hội phù hợp.
            </Typography>
            <Typography variant="caption" sx={{ color: '#94A3B8' }}>
              Xây dựng hành trình nghề nghiệp của bạn.
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
}

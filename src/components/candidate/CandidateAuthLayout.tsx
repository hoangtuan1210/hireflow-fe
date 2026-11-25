'use client';

import type { ReactNode } from 'react';
import NextLink from 'next/link';
import { Avatar, Box, Button, Container, Grid, Typography } from '@mui/material';
import { ArrowRight, BriefcaseBusiness, CheckCircle2, ShieldCheck } from 'lucide-react';

export default function CandidateAuthLayout({ children }: { children: ReactNode }) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        overflow: 'hidden',
        bgcolor: '#F8FAFC',
        background: 'radial-gradient(ellipse at 18% 24%, rgba(37,99,235,0.10), transparent 38%), #F8FAFC',
      }}
    >
      <Container maxWidth="lg">
        <Box
          component="header"
          sx={{
            minHeight: 76,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Box component={NextLink} href="/" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25, textDecoration: 'none' }}>
            <Avatar
              variant="rounded"
              sx={{
                width: 38,
                height: 38,
                bgcolor: '#2563EB',
                borderRadius: 2,
                fontWeight: 800,
                boxShadow: '0 6px 16px rgba(37,99,235,0.2)',
              }}
            >
              H
            </Avatar>
            <Box>
              <Typography sx={{ fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1.1, color: '#172554' }}>
                HireFlow
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748B', fontSize: '0.68rem', letterSpacing: '0.08em' }}>
                CANDIDATE PORTAL
              </Typography>
            </Box>
          </Box>
          <Button
            component={NextLink}
            href="/careers/jobs"
            endIcon={<ArrowRight size={15} />}
            sx={{ color: '#1D4ED8', fontWeight: 650, display: { xs: 'none', sm: 'inline-flex' } }}
          >
            Khám phá việc làm
          </Button>
        </Box>

        <Grid
          container
          spacing={{ xs: 3, md: 8 }}
          sx={{ minHeight: { md: 'calc(100vh - 76px)' }, alignItems: 'center', py: { xs: 2, md: 5 } }}
        >
          <Grid size={{ xs: 12, md: 6 }} sx={{ display: { xs: 'none', md: 'block' } }}>
            <Box sx={{ maxWidth: 500, pr: 2 }}>
              <Box
                sx={{
                  width: 52,
                  height: 52,
                  display: 'grid',
                  placeItems: 'center',
                  mb: 3,
                  borderRadius: 3,
                  bgcolor: '#DBEAFE',
                  color: '#1D4ED8',
                }}
              >
                <BriefcaseBusiness size={24} />
              </Box>
              <Typography
                component="h1"
                sx={{
                  fontSize: { md: '2.6rem', lg: '3.2rem' },
                  fontWeight: 800,
                  lineHeight: 1.08,
                  letterSpacing: '-0.055em',
                  color: '#172554',
                }}
              >
                Bước tiếp theo trong sự nghiệp của bạn.
              </Typography>
              <Typography sx={{ mt: 2, maxWidth: 450, color: '#64748B', fontSize: '1.05rem', lineHeight: 1.75 }}>
                Quản lý hồ sơ ứng tuyển, theo dõi cập nhật từ nhà tuyển dụng và lưu lại những cơ hội phù hợp.
              </Typography>

              <Box sx={{ mt: 4, display: 'grid', gap: 1.75 }}>
                {[
                  'Theo dõi tiến trình ứng tuyển tại một nơi',
                  'Nhận thông báo khi hồ sơ được cập nhật',
                  'Lưu việc làm để xem lại bất cứ lúc nào',
                ].map((item) => (
                  <Box key={item} sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                    <CheckCircle2 size={18} color="#2563EB" />
                    <Typography sx={{ color: '#334155', fontWeight: 550 }}>{item}</Typography>
                  </Box>
                ))}
              </Box>

              <Box
                sx={{
                  mt: 5,
                  p: 2,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  border: '1px solid #DBEAFE',
                  borderRadius: 2.5,
                  bgcolor: 'rgba(255,255,255,0.72)',
                }}
              >
                <ShieldCheck size={20} color="#2563EB" />
                <Typography variant="body2" sx={{ color: '#475569', lineHeight: 1.6 }}>
                  Tài khoản của bạn được bảo vệ bằng xác minh email.
                </Typography>
              </Box>
            </Box>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', justifyContent: { md: 'flex-end' } }}>
            <Box sx={{ width: '100%', maxWidth: 480 }}>{children}</Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}

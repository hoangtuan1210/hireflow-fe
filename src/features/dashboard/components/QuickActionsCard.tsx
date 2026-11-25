'use client';

import React from 'react';
import { Card, CardHeader, CardContent, Box, Typography, Button, Grid } from '@mui/material';
import NextLink from 'next/link';
import { Plus, FileText, Calendar, Users } from 'lucide-react';

export const QuickActionsCard: React.FC = React.memo(() => {
  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardHeader
        title={
          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '0.9375rem', color: '#09090B' }}>
            Thao tác nhanh
          </Typography>
        }
        subheader="Các tác vụ thường dùng"
        slotProps={{ subheader: { sx: { fontSize: '0.75rem', color: '#71717A' } } }}
        sx={{ p: 2, pb: 1 }}
      />

      <CardContent sx={{ flex: 1, p: 2, pt: 1 }}>
        <Grid container spacing={1.25}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Button
              component={NextLink}
              href="/jobs/create"
              variant="outlined"
              fullWidth
              startIcon={<Plus size={15} color="#18181B" />}
              sx={{
                justifyContent: 'flex-start',
                p: 1.25,
                borderRadius: 1.5,
                borderColor: '#E4E4E7',
                color: '#18181B',
                bgcolor: '#FFFFFF',
                '&:hover': {
                  borderColor: '#D4D4D8',
                  bgcolor: '#F4F4F5',
                },
              }}
            >
              <Box sx={{ textAlign: 'left' }}>
                <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.8125rem' }}>
                  Đăng tin tuyển dụng
                </Typography>
                <Typography variant="caption" sx={{ color: '#71717A', fontSize: '0.6875rem' }}>
                  Tạo JD & xuất bản
                </Typography>
              </Box>
            </Button>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <Button
              component={NextLink}
              href="/applications"
              variant="outlined"
              fullWidth
              startIcon={<FileText size={15} color="#18181B" />}
              sx={{
                justifyContent: 'flex-start',
                p: 1.25,
                borderRadius: 1.5,
                borderColor: '#E4E4E7',
                color: '#18181B',
                bgcolor: '#FFFFFF',
                '&:hover': {
                  borderColor: '#D4D4D8',
                  bgcolor: '#F4F4F5',
                },
              }}
            >
              <Box sx={{ textAlign: 'left' }}>
                <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.8125rem' }}>
                  Theo dõi hồ sơ
                </Typography>
                <Typography variant="caption" sx={{ color: '#71717A', fontSize: '0.6875rem' }}>
                  Cập nhật các vòng tuyển
                </Typography>
              </Box>
            </Button>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <Button
              component={NextLink}
              href="/interviews"
              variant="outlined"
              fullWidth
              startIcon={<Calendar size={15} color="#18181B" />}
              sx={{
                justifyContent: 'flex-start',
                p: 1.25,
                borderRadius: 1.5,
                borderColor: '#E4E4E7',
                color: '#18181B',
                bgcolor: '#FFFFFF',
                '&:hover': {
                  borderColor: '#D4D4D8',
                  bgcolor: '#F4F4F5',
                },
              }}
            >
              <Box sx={{ textAlign: 'left' }}>
                <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.8125rem' }}>
                  Lên lịch phỏng vấn
                </Typography>
                <Typography variant="caption" sx={{ color: '#71717A', fontSize: '0.6875rem' }}>
                  Tạo phòng Meet & giờ hẹn
                </Typography>
              </Box>
            </Button>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <Button
              component={NextLink}
              href="/candidates"
              variant="outlined"
              fullWidth
              startIcon={<Users size={15} color="#18181B" />}
              sx={{
                justifyContent: 'flex-start',
                p: 1.25,
                borderRadius: 1.5,
                borderColor: '#E4E4E7',
                color: '#18181B',
                bgcolor: '#FFFFFF',
                '&:hover': {
                  borderColor: '#D4D4D8',
                  bgcolor: '#F4F4F5',
                },
              }}
            >
              <Box sx={{ textAlign: 'left' }}>
                <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.8125rem' }}>
                  Xem danh sách ứng viên
                </Typography>
                <Typography variant="caption" sx={{ color: '#71717A', fontSize: '0.6875rem' }}>
                  Tìm kiếm và xem hồ sơ ứng viên
                </Typography>
              </Box>
            </Button>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
});

QuickActionsCard.displayName = 'QuickActionsCard';
export default QuickActionsCard;

'use client';

import React from 'react';
import {
  Box,
  Card,
  CardHeader,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Divider,
} from '@mui/material';
import PageHeader from '@/components/common/PageHeader';

export default function SettingsPage() {
  return (
    <Box sx={{ pb: 3 }}>
      <PageHeader
        title="Cài đặt tổ chức"
        subtitle="Thông tin doanh nghiệp và cấu hình hệ thống"
        breadcrumbs={[
          { label: 'HireFlow', href: '/dashboard' },
          { label: 'Cài đặt' },
        ]}
      />

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Card>
            <CardHeader
              title={<Typography variant="h6" sx={{ fontWeight: 600, fontSize: '0.9375rem', color: '#09090B' }}>Thông tin doanh nghiệp</Typography>}
              subheader="Hiển thị trên trang tuyển dụng và thư mời phỏng vấn"
              subheaderTypographyProps={{ fontSize: '0.75rem', color: '#71717A' }}
              sx={{ p: 2, pb: 1 }}
            />
            <Divider />
            <CardContent sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField label="Tên doanh nghiệp" defaultValue="TechCorp Vietnam" fullWidth size="small" />
              <TextField label="Định danh (Slug)" defaultValue="techcorp-vietnam" fullWidth size="small" />
              <TextField label="Lĩnh vực" defaultValue="Công nghệ thông tin / Phần mềm" fullWidth size="small" />
              <TextField label="Quy mô" defaultValue="100 - 500 nhân sự" fullWidth size="small" />
              <TextField label="Website" defaultValue="https://techcorp.vn" fullWidth size="small" />
              <TextField
                label="Mô tả"
                multiline
                rows={3}
                defaultValue="TechCorp là công ty công nghệ chuyên cung cấp giải pháp chuyển đổi số và phát triển phần mềm doanh nghiệp."
                fullWidth
              />

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                <Button
                  variant="contained"
                  sx={{
                    bgcolor: '#18181B',
                    color: '#FFFFFF',
                    fontWeight: 500,
                    borderRadius: 1.5,
                    px: 2,
                    '&:hover': { bgcolor: '#27272A' },
                  }}
                >
                  Lưu thay đổi
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ p: 2 }}>
            <Typography variant="body1" sx={{ fontWeight: 600, color: '#09090B', mb: 0.5, fontSize: '0.875rem' }}>
              Gói dịch vụ
            </Typography>
            <Typography variant="caption" sx={{ color: '#71717A', display: 'block', mb: 2 }}>
              Đang sử dụng gói <strong>Enterprise</strong> với không giới hạn vị trí tuyển dụng và đánh giá AI.
            </Typography>
            <Button
              variant="outlined"
              fullWidth
              sx={{
                color: '#18181B',
                borderColor: '#E4E4E7',
                borderRadius: 1.5,
                fontWeight: 500,
                fontSize: '0.8125rem',
                '&:hover': { bgcolor: '#F4F4F5' },
              }}
            >
              Quản lý gói & Hóa đơn
            </Button>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

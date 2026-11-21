'use client';

import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import { Plus } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import SearchInput from '@/components/common/SearchInput';
import StatusChip from '@/components/common/StatusChip';
import { MOCK_DASHBOARD_DATA } from '@/features/dashboard/mock-data';

export default function CandidatesPage() {
  const [searchTerm, setSearchTerm] = useState('');

  const candidates = MOCK_DASHBOARD_DATA.recentCandidates.filter((c) =>
    c.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.appliedJobTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box sx={{ pb: 3 }}>
      <PageHeader
        title="Hồ sơ ứng viên"
        subtitle="Danh sách nhân tài và tiến trình tuyển dụng"
        breadcrumbs={[
          { label: 'HireFlow', href: '/dashboard' },
          { label: 'Ứng viên' },
        ]}
        actions={
          <Button
            variant="contained"
            startIcon={<Plus size={14} />}
            sx={{
              bgcolor: '#18181B',
              color: '#FFFFFF',
              fontWeight: 500,
              borderRadius: 1.5,
              '&:hover': { bgcolor: '#27272A' },
            }}
          >
            Thêm ứng viên
          </Button>
        }
      />

      <Card>
        <CardContent sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
          <SearchInput
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Tìm theo tên, email, vị trí..."
            width={280}
          />
          <Typography variant="caption" sx={{ color: '#71717A' }}>
            {candidates.length} ứng viên
          </Typography>
        </CardContent>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Ứng viên</TableCell>
                <TableCell>Vị trí</TableCell>
                <TableCell>Kinh nghiệm</TableCell>
                <TableCell>Trạng thái</TableCell>
                <TableCell>Đánh giá</TableCell>
                <TableCell align="right">Thao tác</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {candidates.map((c) => (
                <TableRow key={c.id} hover sx={{ '&:hover': { bgcolor: '#FAFAFA' } }}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                      <Avatar src={c.avatarUrl} alt={c.fullName} sx={{ width: 28, height: 28 }} />
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500, color: '#09090B', fontSize: '0.8125rem' }}>
                          {c.fullName}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#A1A1AA', fontSize: '0.6875rem' }}>
                          {c.email}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ color: '#27272A', fontSize: '0.8125rem' }}>
                      {c.appliedJobTitle}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption" sx={{ color: '#71717A' }}>
                      {c.experienceYears} năm
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <StatusChip status={c.stage} size="small" />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.75rem', color: '#18181B' }}>
                      {c.rating.toFixed(1)} / 5.0
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      variant="outlined"
                      size="small"
                      sx={{
                        borderRadius: 1.25,
                        fontSize: '0.75rem',
                        py: 0.35,
                        px: 1.25,
                        borderColor: '#E4E4E7',
                        color: '#18181B',
                      }}
                    >
                      Hồ sơ
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
}

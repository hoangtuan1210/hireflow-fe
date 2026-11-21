'use client';

import React from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Box,
  Typography,
  Avatar,
  Button,
} from '@mui/material';
import NextLink from 'next/link';
import { ChevronRight } from 'lucide-react';
import StatusChip from '@/components/common/StatusChip';
import { Candidate } from '@/types';

interface RecentApplicationsTableProps {
  candidates: Candidate[];
}

export const RecentApplicationsTable: React.FC<RecentApplicationsTableProps> = React.memo(({ candidates }) => {
  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardHeader
        title={
          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '0.9375rem', color: '#09090B' }}>
            Hồ sơ ứng tuyển mới
          </Typography>
        }
        subheader="Các ứng viên nộp đơn gần nhất vào hệ thống"
        subheaderTypographyProps={{ fontSize: '0.75rem', color: '#71717A' }}
        action={
          <Button
            component={NextLink}
            href="/applications"
            size="small"
            endIcon={<ChevronRight size={13} />}
            sx={{
              fontWeight: 500,
              fontSize: '0.75rem',
              color: '#71717A',
              '&:hover': { color: '#09090B', bgcolor: 'transparent' },
            }}
          >
            Tất cả
          </Button>
        }
        sx={{ p: 2, pb: 1 }}
      />

      <CardContent sx={{ flex: 1, p: 0, '&:last-child': { pb: 0 } }}>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Ứng viên</TableCell>
                <TableCell>Vị trí</TableCell>
                <TableCell>Giai đoạn</TableCell>
                <TableCell>Đánh giá CV</TableCell>
                <TableCell align="right">Thời gian</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {candidates.map((candidate) => (
                <TableRow
                  key={candidate.id}
                  hover
                  sx={{
                    cursor: 'pointer',
                    '&:last-child td, &:last-child th': { border: 0 },
                    '&:hover': { bgcolor: '#FAFAFA' },
                  }}
                >
                  {/* Candidate Info */}
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                      <Avatar
                        src={candidate.avatarUrl}
                        alt={candidate.fullName}
                        sx={{ width: 28, height: 28, fontSize: '0.75rem' }}
                      />
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500, color: '#09090B', fontSize: '0.8125rem' }}>
                          {candidate.fullName}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#A1A1AA', fontSize: '0.6875rem' }}>
                          {candidate.email}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>

                  {/* Applied Job */}
                  <TableCell>
                    <Typography variant="body2" sx={{ color: '#27272A', fontSize: '0.8125rem' }}>
                      {candidate.appliedJobTitle}
                    </Typography>
                  </TableCell>

                  {/* Status */}
                  <TableCell>
                    <StatusChip status={candidate.stage} size="small" />
                  </TableCell>

                  {/* Rating */}
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.75rem', color: '#18181B' }}>
                        {candidate.rating.toFixed(1)}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#A1A1AA', fontSize: '0.6875rem' }}>
                        / 5.0
                      </Typography>
                    </Box>
                  </TableCell>

                  {/* Applied Time */}
                  <TableCell align="right">
                    <Typography variant="caption" sx={{ color: '#A1A1AA', fontSize: '0.75rem' }}>
                      {candidate.appliedAt}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );
});

RecentApplicationsTable.displayName = 'RecentApplicationsTable';
export default RecentApplicationsTable;

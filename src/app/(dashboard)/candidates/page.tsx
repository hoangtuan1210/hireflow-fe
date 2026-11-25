'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Avatar,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import PageHeader from '@/components/common/PageHeader';
import SearchInput from '@/components/common/SearchInput';
import StatusChip from '@/components/common/StatusChip';
import { candidateService, CandidateApiResponse } from '@/services/candidateService';
import { applicationService } from '@/services/applicationService';

export default function CandidatesPage() {
  return (
    <Suspense fallback={<Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress size={26} /></Box>}>
      <CandidatesPageContent />
    </Suspense>
  );
}

function CandidatesPageContent() {
  const searchParams = useSearchParams();
  const queryFromUrl = searchParams.get('search') ?? '';
  const [searchState, setSearchState] = useState(() => ({
    query: queryFromUrl,
    value: queryFromUrl,
  }));
  const searchTerm = searchState.query === queryFromUrl ? searchState.value : queryFromUrl;
  const [candidates, setCandidates] = useState<CandidateApiResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingApplicationId, setDownloadingApplicationId] = useState<string | null>(null);

  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        setLoading(true);
        setError(null);
        setCandidates(await candidateService.getCandidates());
      } catch (err) {
        console.error('Lỗi khi tải danh sách ứng viên:', err);
        setError('Không thể tải danh sách ứng viên. Vui lòng thử lại.');
      } finally {
        setLoading(false);
      }
    };

    fetchCandidates();
  }, []);

  const filteredCandidates = useMemo(() => {
    const query = searchTerm.toLowerCase();
    return candidates.filter((candidate) =>
      candidate.fullName.toLowerCase().includes(query) ||
      candidate.email.toLowerCase().includes(query) ||
      candidate.applications.some((application) => application.jobTitle.toLowerCase().includes(query))
    );
  }, [candidates, searchTerm]);

  const formatAppliedAt = (value?: string) => value
    ? new Date(value).toLocaleDateString('vi-VN')
    : '—';

  const handleDownloadResume = async (applicationId: string) => {
    try {
      setDownloadingApplicationId(applicationId);
      const { file, fileName } = await applicationService.downloadResume(applicationId);
      const fileUrl = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = fileUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(fileUrl), 1000);
    } catch (downloadError) {
      console.error('Lỗi khi tải CV ứng viên:', downloadError);
      setError('Không thể tải CV. Vui lòng thử lại.');
    } finally {
      setDownloadingApplicationId(null);
    }
  };

  return (
    <Box sx={{ pb: 3 }}>
      <PageHeader
        title="Hồ sơ ứng viên"
        subtitle="Danh sách nhân tài và tiến trình tuyển dụng"
        breadcrumbs={[
          { label: 'HireFlow', href: '/dashboard' },
          { label: 'Ứng viên' },
        ]}
      />

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Card>
        <CardContent sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
          <SearchInput
            value={searchTerm}
            onChange={(value) => setSearchState({ query: queryFromUrl, value })}
            placeholder="Tìm theo tên, email, vị trí..."
            width={280}
          />
          <Typography variant="caption" sx={{ color: '#71717A' }}>
            {filteredCandidates.length} ứng viên
          </Typography>
        </CardContent>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Ứng viên</TableCell>
                <TableCell>Vị trí ứng tuyển</TableCell>
                <TableCell>Số đơn</TableCell>
                <TableCell>Trạng thái mới nhất</TableCell>
                <TableCell>Ngày ứng tuyển gần nhất</TableCell>
                <TableCell align="right">CV</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                    <CircularProgress size={24} />
                  </TableCell>
                </TableRow>
              ) : filteredCandidates.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 5, color: '#71717A' }}>
                    {error ? 'Không thể hiển thị dữ liệu' : 'Chưa có ứng viên ứng tuyển vào các tin tuyển dụng'}
                  </TableCell>
                </TableRow>
              ) : filteredCandidates.map((c) => {
                const latestApplication = c.applications[0];
                const latestResumeUrl = latestApplication?.resumeUrl;
                return (
                <TableRow key={c.id} hover sx={{ '&:hover': { bgcolor: '#FAFAFA' } }}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                      <Avatar alt={c.fullName} sx={{ width: 28, height: 28 }}>
                        {c.fullName.slice(0, 1).toUpperCase()}
                      </Avatar>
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
                      {c.applications.map((application) => application.jobTitle).join(', ')}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption" sx={{ color: '#71717A' }}>
                      {c.applications.length}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <StatusChip status={latestApplication?.status ?? 'APPLIED'} size="small" />
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption" sx={{ color: '#71717A' }}>
                      {formatAppliedAt(latestApplication?.appliedAt)}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      variant="outlined"
                      size="small"
                      disabled={!latestResumeUrl}
                      onClick={() => latestApplication && handleDownloadResume(latestApplication.id)}
                      sx={{
                        borderRadius: 1.25,
                        fontSize: '0.75rem',
                        py: 0.35,
                        px: 1.25,
                        borderColor: '#E4E4E7',
                        color: '#18181B',
                      }}
                    >
                      {downloadingApplicationId === latestApplication?.id ? 'Đang tải...' : 'Tải CV'}
                    </Button>
                  </TableCell>
                </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  Typography,
  Button,
  Grid,
  Skeleton,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  CircularProgress,
  Switch,
} from '@mui/material';
import NextLink from 'next/link';
import { Plus, MapPin, DollarSign, Users, Briefcase } from 'lucide-react';
import axios from 'axios';
import PageHeader from '@/components/common/PageHeader';
import SearchInput from '@/components/common/SearchInput';
import StatusChip from '@/components/common/StatusChip';
import { jobService } from '@/services/jobService';
import type { JobApiResponse, JobStatusUpdate } from '@/services/jobService';

function formatSalary(min?: number, max?: number): string {
  if (min == null && max == null) return 'Thương lượng';
  if (min != null && max != null) {
    return `${(min / 1_000_000).toFixed(0)} - ${(max / 1_000_000).toFixed(0)} triệu`;
  }
  if (min != null) return `Từ ${(min / 1_000_000).toFixed(0)} triệu`;
  if (max != null) return `Đến ${(max / 1_000_000).toFixed(0)} triệu`;
  return 'Thương lượng';
}

export default function JobsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [jobs, setJobs] = useState<JobApiResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [jobToUpdate, setJobToUpdate] = useState<JobApiResponse | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [updatingJobId, setUpdatingJobId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    jobService.getJobs()
      .then(({ data }) => {
        if (active) setJobs(data);
      })
      .catch((requestError: unknown) => {
        console.error('Lỗi khi tải danh sách tin tuyển dụng:', requestError);
        if (active) setError('Không thể tải danh sách tin tuyển dụng. Vui lòng thử lại.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredJobs = jobs.filter((job) =>
    job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (job.experienceLevel ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (job.location ?? '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const nextStatus: JobStatusUpdate | null = jobToUpdate
    ? jobToUpdate.status === 'PUBLISHED'
      ? 'CLOSED'
      : jobToUpdate.status === 'CLOSED'
        ? 'PUBLISHED'
        : null
    : null;

  const handleUpdateStatus = async () => {
    if (!jobToUpdate || !nextStatus) return;

    setUpdatingJobId(jobToUpdate.id);
    setStatusError(null);
    try {
      await jobService.updateJobStatus(jobToUpdate.id, nextStatus);
      setJobs((currentJobs) =>
        currentJobs.map((job) =>
          job.id === jobToUpdate.id ? { ...job, status: nextStatus } : job
        )
      );
      setJobToUpdate(null);
    } catch (requestError: unknown) {
      console.error('Lỗi khi cập nhật trạng thái tin tuyển dụng:', requestError);
      const message = axios.isAxiosError<{ message?: string }>(requestError)
        ? requestError.response?.data?.message
        : undefined;
      setStatusError(message || 'Không thể cập nhật trạng thái tin tuyển dụng. Vui lòng thử lại.');
    } finally {
      setUpdatingJobId(null);
    }
  };

  return (
    <Box sx={{ pb: 3 }}>
      <PageHeader
        title="Tin tuyển dụng"
        subtitle="Quản lý và theo dõi các vị trí đang mở"
        breadcrumbs={[
          { label: 'HireFlow', href: '/dashboard' },
          { label: 'Tin tuyển dụng' },
        ]}
        actions={
          <Button
            component={NextLink}
            href="/jobs/create"
            variant="contained"
            startIcon={<Plus size={14} />}
            sx={{
              bgcolor: '#2563EB',
              color: '#FFFFFF',
              fontWeight: 500,
              borderRadius: 1.5,
              '&:hover': { bgcolor: '#1D4ED8' },
            }}
          >
            Đăng tin mới
          </Button>
        }
      />

      {/* Filter Bar */}
      <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
        <SearchInput
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="Tìm theo vị trí, địa điểm..."
          width={280}
        />
        {!loading && (
          <Typography variant="caption" sx={{ color: '#71717A' }}>
            {filteredJobs.length} vị trí
          </Typography>
        )}
      </Box>

      {/* Error state */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Loading skeleton */}
      {loading && (
        <Grid container spacing={2}>
          {[1, 2, 3, 4].map((i) => (
            <Grid key={i} size={{ xs: 12, md: 6 }}>
              <Card sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                  <Box sx={{ flex: 1 }}>
                    <Skeleton variant="text" width="60%" height={24} />
                    <Skeleton variant="text" width="40%" height={18} />
                  </Box>
                  <Skeleton variant="rounded" width={70} height={24} />
                </Box>
                <Skeleton variant="text" width="80%" height={18} sx={{ mb: 2 }} />
                <Skeleton variant="text" width="100%" height={1} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1.5 }}>
                  <Skeleton variant="text" width={60} height={18} />
                  <Skeleton variant="rounded" width={64} height={28} />
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Empty state */}
      {!loading && !error && filteredJobs.length === 0 && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            py: 10,
            gap: 2,
            color: '#71717A',
          }}
        >
          <Briefcase size={40} strokeWidth={1.2} />
          <Typography variant="body1" sx={{ fontWeight: 500, color: '#3F3F46' }}>
            {searchTerm ? 'Không tìm thấy vị trí phù hợp' : 'Chưa có tin tuyển dụng nào'}
          </Typography>
          <Typography variant="caption">
            {searchTerm
              ? 'Thử tìm kiếm với từ khóa khác'
              : 'Bắt đầu bằng cách đăng tin tuyển dụng đầu tiên'}
          </Typography>
          {!searchTerm && (
            <Button
              component={NextLink}
              href="/jobs/create"
              variant="contained"
              startIcon={<Plus size={14} />}
              sx={{
                mt: 1,
                bgcolor: '#2563EB',
                color: '#FFFFFF',
                fontWeight: 500,
                borderRadius: 1.5,
                '&:hover': { bgcolor: '#1D4ED8' },
              }}
            >
              Đăng tin mới
            </Button> 
          )}
        </Box>
      )}

      {/* Jobs Grid */}
      {!loading && !error && filteredJobs.length > 0 && (
        <Grid container spacing={2}>
          {filteredJobs.map((job) => (
            <Grid key={job.id} size={{ xs: 12, md: 6 }}>
              <Card
                sx={{
                  p: 2,
                  transition: 'border-color 0.15s ease',
                  '&:hover': { borderColor: '#D4D4D8' },
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                  <Box>
                    <Typography variant="body1" sx={{ fontWeight: 600, color: '#09090B', mb: 0.5, fontSize: '0.9375rem' }}>
                      {job.title}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#71717A' }}>
                      {job.experienceLevel ?? '—'}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <StatusChip status={job.status} size="small" />
                    {(job.status === 'PUBLISHED' || job.status === 'CLOSED') && (
                      <Switch
                        size="small"
                        checked={job.status === 'PUBLISHED'}
                        disabled={updatingJobId !== null}
                        onChange={() => {
                          setStatusError(null);
                          setJobToUpdate(job);
                        }}
                        slotProps={{ input: { 'aria-label': `Trạng thái tuyển dụng: ${job.title}` } }}
                        sx={{
                          '& .MuiSwitch-switchBase.Mui-checked': { color: '#16A34A' },
                          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                            bgcolor: '#16A34A',
                          },
                        }}
                      />
                    )}
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', gap: 2, mb: 2, color: '#71717A', flexWrap: 'wrap' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <MapPin size={13} color="#A1A1AA" />
                    <Typography variant="caption">{job.location ?? 'Chưa xác định'}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <DollarSign size={13} color="#A1A1AA" />
                    <Typography variant="caption">
                      {formatSalary(job.salaryMin, job.salaryMax)}
                    </Typography>
                  </Box>
                </Box>

                <Box
                  sx={{
                    pt: 1.5,
                    borderTop: '1px solid #F4F4F5',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                    <Users size={14} color="#71717A" />
                    <Typography variant="caption" sx={{ fontWeight: 500, color: '#27272A' }}>
                      {job.applicantsCount} hồ sơ
                    </Typography>
                  </Box>

                  <Button
                    component={NextLink}
                    href={`/jobs/${job.id}`}
                    variant="outlined"
                    size="small"
                    sx={{
                      borderRadius: 1.25,
                      fontSize: '0.75rem',
                      py: 0.35,
                      px: 1.25,
                      color: '#18181B',
                      borderColor: '#E4E4E7',
                    }}
                  >
                    Chi tiết
                  </Button>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog
        open={jobToUpdate !== null}
        onClose={() => {
          if (updatingJobId === null) {
            setJobToUpdate(null);
            setStatusError(null);
          }
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>
          {nextStatus === 'CLOSED' ? 'Đóng tin tuyển dụng?' : 'Mở lại tin tuyển dụng?'}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {nextStatus === 'CLOSED'
              ? `Ứng viên sẽ không thể nộp hồ sơ mới cho vị trí “${jobToUpdate?.title ?? ''}”.`
              : `Tin “${jobToUpdate?.title ?? ''}” sẽ hiển thị lại và nhận hồ sơ ứng tuyển.`}
          </DialogContentText>
          {statusError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {statusError}
            </Alert>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => {
              setJobToUpdate(null);
              setStatusError(null);
            }}
            disabled={updatingJobId !== null}
          >
            Hủy
          </Button>
          <Button
            variant="contained"
            onClick={handleUpdateStatus}
            disabled={!nextStatus || updatingJobId !== null}
          >
            {updatingJobId !== null ? (
              <CircularProgress size={18} color="inherit" />
            ) : nextStatus === 'CLOSED' ? (
              'Đóng tin'
            ) : (
              'Mở lại'
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

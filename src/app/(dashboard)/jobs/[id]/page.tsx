'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  Typography,
  Button,
  Grid,
  Chip,
  Divider,
  Skeleton,
  Alert,
} from '@mui/material';
import NextLink from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  MapPin,
  DollarSign,
  Briefcase,
  Calendar,
  Users,
  Clock,
  Edit,
  Share2,
} from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import StatusChip from '@/components/common/StatusChip';
import { jobService, JobApiResponse } from '@/services/jobService';

// ─── helpers ────────────────────────────────────────────────────────────────

const EMPLOYMENT_TYPE_LABEL: Record<string, string> = {
  FULL_TIME: 'Toàn thời gian',
  PART_TIME: 'Bán thời gian',
  CONTRACT: 'Hợp đồng',
  INTERNSHIP: 'Thực tập',
};

const EXPERIENCE_LEVEL_LABEL: Record<string, string> = {
  INTERN: 'Thực tập sinh',
  JUNIOR: 'Junior (1-2 năm)',
  MID: 'Mid-level (3-5 năm)',
  SENIOR: 'Senior (5+ năm)',
  LEAD: 'Tech Lead / Manager',
};

const formatSalary = (min?: number, max?: number, currency = 'VND') => {
  if (!min && !max) return 'Thương lượng';
  const fmt = (n: number) =>
    currency === 'VND'
      ? `${(n / 1_000_000).toFixed(0)} triệu`
      : `$${n.toLocaleString()}`;
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `Từ ${fmt(min)}`;
  return `Đến ${fmt(max!)}`;
};

const formatDate = (dateStr?: string | null) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

// ─── Info row ────────────────────────────────────────────────────────────────

const InfoRow = ({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) => (
  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
    <Box sx={{ mt: 0.25, color: '#A1A1AA', flexShrink: 0 }}>{icon}</Box>
    <Box>
      <Typography variant="caption" sx={{ color: '#71717A', display: 'block' }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 500, color: '#09090B' }}>
        {value}
      </Typography>
    </Box>
  </Box>
);

// ─── RichText renderer ───────────────────────────────────────────────────────

const RichText = ({ content }: { content?: string }) => {
  if (!content) return <Typography variant="body2" sx={{ color: '#71717A' }}>—</Typography>;
  return (
    <>
      {content.split('\n').map((line, i) =>
        line.trim() ? (
          <Typography key={i} variant="body2" sx={{ color: '#3F3F46', lineHeight: 1.75, mb: 0.5 }}>
            {line}
          </Typography>
        ) : (
          <Box key={i} sx={{ height: 8 }} />
        )
      )}
    </>
  );
};

// ─── Skeleton ────────────────────────────────────────────────────────────────

const DetailSkeleton = () => (
  <Box>
    <Skeleton variant="text" width="45%" height={36} sx={{ mb: 1 }} />
    <Skeleton variant="text" width="30%" height={22} sx={{ mb: 3 }} />
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, md: 8 }}>
        <Card sx={{ p: 3, mb: 3 }}>
          <Skeleton variant="text" width="20%" height={22} sx={{ mb: 2 }} />
          {[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} variant="text" height={18} />)}
        </Card>
        <Card sx={{ p: 3 }}>
          <Skeleton variant="text" width="20%" height={22} sx={{ mb: 2 }} />
          {[1, 2, 3].map((i) => <Skeleton key={i} variant="text" height={18} />)}
        </Card>
      </Grid>
      <Grid size={{ xs: 12, md: 4 }}>
        <Card sx={{ p: 3 }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <Box key={i} sx={{ mb: 2.5 }}>
              <Skeleton variant="text" width="40%" height={16} />
              <Skeleton variant="text" width="60%" height={20} />
            </Box>
          ))}
        </Card>
      </Grid>
    </Grid>
  </Box>
);

// ─── Main page ───────────────────────────────────────────────────────────────

export default function JobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [job, setJob] = useState<JobApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    const fetchJob = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await jobService.getJobById(id);
        // ApiResponse<JobResponse> → res.data là phần data
        setJob(res.data as JobApiResponse);
      } catch (err: unknown) {
        console.error('Lỗi khi tải chi tiết tin tuyển dụng:', err);
        setError('Không tìm thấy tin tuyển dụng hoặc đã xảy ra lỗi.');
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // ── Loading ──
  if (loading) {
    return (
      <Box sx={{ pb: 3 }}>
        <PageHeader
          title=""
          breadcrumbs={[
            { label: 'HireFlow', href: '/dashboard' },
            { label: 'Tin tuyển dụng', href: '/jobs' },
            { label: 'Đang tải...' },
          ]}
        />
        <DetailSkeleton />
      </Box>
    );
  }

  // ── Error ──
  if (error || !job) {
    return (
      <Box sx={{ pb: 3 }}>
        <PageHeader
          title="Không tìm thấy"
          breadcrumbs={[
            { label: 'HireFlow', href: '/dashboard' },
            { label: 'Tin tuyển dụng', href: '/jobs' },
            { label: 'Lỗi' },
          ]}
        />
        <Alert severity="error" sx={{ mb: 3 }}>
          {error ?? 'Không tìm thấy tin tuyển dụng.'}
        </Alert>
        <Button
          component={NextLink}
          href="/jobs"
          variant="outlined"
          startIcon={<ArrowLeft size={14} />}
          sx={{ borderRadius: 1.5, color: '#18181B', borderColor: '#E4E4E7' }}
        >
          Quay lại danh sách
        </Button>
      </Box>
    );
  }

  const empLabel = EMPLOYMENT_TYPE_LABEL[job.employmentType] ?? job.employmentType;
  const expLabel = EXPERIENCE_LEVEL_LABEL[job.experienceLevel] ?? job.experienceLevel ?? '—';

  return (
    <Box sx={{ pb: 4 }}>
      <PageHeader
        title={job.title}
        subtitle={job.organizationName}
        breadcrumbs={[
          { label: 'HireFlow', href: '/dashboard' },
          { label: 'Tin tuyển dụng', href: '/jobs' },
          { label: job.title },
        ]}
        actions={
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={<Share2 size={13} />}
              onClick={handleCopyLink}
              sx={{
                borderRadius: 1.5,
                fontSize: '0.8125rem',
                color: copied ? '#16A34A' : '#3F3F46',
                borderColor: copied ? '#16A34A' : '#E4E4E7',
                transition: 'all 0.2s',
              }}
            >
              {copied ? 'Đã sao chép!' : 'Sao chép link'}
            </Button>
            <Button
              variant="contained"
              size="small"
              startIcon={<Edit size={13} />}
              onClick={() => router.push(`/jobs/${id}/edit`)}
              sx={{
                borderRadius: 1.5,
                fontSize: '0.8125rem',
                bgcolor: '#2563EB',
                '&:hover': { bgcolor: '#1D4ED8' },
              }}
            >
              Chỉnh sửa
            </Button>
          </Box>
        }
      />

      <Grid container spacing={3}>
        {/* ── LEFT: nội dung chính ── */}
        <Grid size={{ xs: 12, md: 8 }}>
          {/* Mô tả công việc */}
          <Card sx={{ p: 3, mb: 3 }}>
            <Typography variant="body1" sx={{ fontWeight: 600, color: '#09090B', mb: 2 }}>
              Mô tả công việc
            </Typography>
            <RichText content={job.description} />
          </Card>

          {/* Yêu cầu ứng viên */}
          {job.requirements && (
            <Card sx={{ p: 3, mb: 3 }}>
              <Typography variant="body1" sx={{ fontWeight: 600, color: '#09090B', mb: 2 }}>
                Yêu cầu ứng viên
              </Typography>
              <RichText content={job.requirements} />
            </Card>
          )}

          {/* Quyền lợi */}
          {job.benefits && (
            <Card sx={{ p: 3, mb: 3 }}>
              <Typography variant="body1" sx={{ fontWeight: 600, color: '#09090B', mb: 2 }}>
                Quyền lợi
              </Typography>
              <RichText content={job.benefits} />
            </Card>
          )}

          {/* Kỹ năng */}
          {job.skills && job.skills.length > 0 && (
            <Card sx={{ p: 3 }}>
              <Typography variant="body1" sx={{ fontWeight: 600, color: '#09090B', mb: 2 }}>
                Kỹ năng yêu cầu
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {job.skills.map((skill) => (
                  <Chip
                    key={skill}
                    label={skill}
                    size="small"
                    sx={{
                      bgcolor: '#F4F4F5',
                      border: '1px solid #E4E4E7',
                      color: '#3F3F46',
                      fontWeight: 500,
                      fontSize: '0.75rem',
                      borderRadius: '6px',
                    }}
                  />
                ))}
              </Box>
            </Card>
          )}
        </Grid>

        {/* ── RIGHT: sidebar thông tin ── */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ p: 3, position: 'sticky', top: 80 }}>
            {/* Trạng thái + ứng viên */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
              <StatusChip status={job.status} />
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <Users size={14} color="#71717A" />
                <Typography variant="caption" sx={{ fontWeight: 600, color: '#09090B' }}>
                  {job.applicantsCount} hồ sơ
                </Typography>
              </Box>
            </Box>

            <Divider sx={{ mb: 2.5 }} />

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <InfoRow
                icon={<MapPin size={16} />}
                label="Địa điểm"
                value={job.location ?? 'Chưa xác định'}
              />
              <InfoRow
                icon={<DollarSign size={16} />}
                label="Mức lương"
                value={formatSalary(job.salaryMin, job.salaryMax, job.currency)}
              />
              <InfoRow
                icon={<Briefcase size={16} />}
                label="Hình thức"
                value={empLabel}
              />
              <InfoRow
                icon={<Clock size={16} />}
                label="Kinh nghiệm"
                value={expLabel}
              />
              <InfoRow
                icon={<Calendar size={16} />}
                label="Hạn nộp hồ sơ"
                value={formatDate(job.deadline)}
              />
              <InfoRow
                icon={<Calendar size={16} />}
                label="Ngày đăng"
                value={formatDate(job.publishedAt ?? job.createdAt)}
              />
            </Box>

            <Divider sx={{ my: 2.5 }} />

            {/* Nút xem hồ sơ */}
            <Button
              fullWidth
              variant="contained"
              startIcon={<Users size={14} />}
              sx={{
                bgcolor: '#2563EB',
                borderRadius: 1.5,
                fontWeight: 500,
                '&:hover': { bgcolor: '#1D4ED8' },
              }}
              onClick={() => router.push(`/jobs/${id}/applications`)}
            >
              Xem hồ sơ ứng tuyển
            </Button>

            {/* Nút quay lại */}
            <Button
              fullWidth
              variant="outlined"
              startIcon={<ArrowLeft size={14} />}
              component={NextLink}
              href="/jobs"
              sx={{
                mt: 1.5,
                borderRadius: 1.5,
                color: '#3F3F46',
                borderColor: '#E4E4E7',
              }}
            >
              Quay lại danh sách
            </Button>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

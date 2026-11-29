'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Container,
  FormControlLabel,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Typography,
} from '@mui/material';
import { ArrowLeft, Sparkles } from 'lucide-react';
import CandidateCvPreview from '@/components/candidate/CandidateCvPreview';
import CandidateCvReviewPanel from '@/components/candidate/CandidateCvReviewPanel';
import CandidateSiteLayout from '@/components/candidate/CandidateSiteLayout';
import {
  authService,
  clearAuthSession,
  isCandidateAccount,
} from '@/services/authService';
import {
  candidateCvService,
  type CandidateCv,
  type CandidateCvReview,
} from '@/services/candidateCvService';
import { jobService, type JobApiResponse } from '@/services/jobService';

const apiErrorMessage = (error: unknown, fallback: string) => (
  axios.isAxiosError<{ message?: string }>(error)
    ? error.response?.data?.message ?? fallback
    : fallback
);

export default function CandidateCvReviewPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState('');
  const [cvs, setCvs] = useState<CandidateCv[]>([]);
  const [jobs, setJobs] = useState<JobApiResponse[]>([]);
  const [selectedCvId, setSelectedCvId] = useState('');
  const [selectedJobId, setSelectedJobId] = useState('');
  const [consentToReview, setConsentToReview] = useState(false);
  const [review, setReview] = useState<CandidateCvReview | null>(null);

  useEffect(() => {
    let active = true;

    const load = async () => {
      const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
      if (!token) {
        router.replace('/candidate/login');
        return;
      }

      try {
        const account = await authService.getCurrentUser();
        if (!active) return;
        if (!isCandidateAccount(account.role)) {
          clearAuthSession();
          router.replace('/candidate/login');
          return;
        }

        const [savedCvs, jobsResponse] = await Promise.all([
          candidateCvService.getAll(),
          jobService.getJobs(),
        ]);
        if (!active) return;

        setCvs(savedCvs);
        setJobs(jobsResponse.data.filter((job) => job.status === 'PUBLISHED'));
        const requestedCvId = new URLSearchParams(window.location.search).get('cvId');
        setSelectedCvId(
          savedCvs.find((cv) => cv.id === requestedCvId)?.id ?? savedCvs[0]?.id ?? ''
        );
      } catch (requestError: unknown) {
        if (!active) return;
        if (axios.isAxiosError(requestError) && requestError.response?.status === 401) {
          clearAuthSession();
          router.replace('/candidate/login');
          return;
        }
        setError(apiErrorMessage(requestError, 'Không thể tải dữ liệu đánh giá CV. Vui lòng thử lại.'));
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [router]);

  const selectedCv = cvs.find((cv) => cv.id === selectedCvId) ?? null;

  const handleReview = async () => {
    if (!selectedCvId || !selectedJobId) {
      setError('Vui lòng chọn CV và công việc muốn ứng tuyển.');
      return;
    }
    if (!consentToReview) {
      setError('Vui lòng xác nhận trước khi gửi nội dung nghề nghiệp để AI đánh giá.');
      return;
    }

    setReviewing(true);
    setError(null);
    try {
      const result = await candidateCvService.review(selectedCvId, selectedJobId);
      setReview(result);
      setToast('Đã hoàn tất đánh giá CV.');
    } catch (requestError: unknown) {
      setError(apiErrorMessage(requestError, 'Không thể đánh giá CV. Vui lòng thử lại.'));
    } finally {
      setReviewing(false);
    }
  };

  if (loading) {
    return (
      <CandidateSiteLayout>
        <Box sx={{ minHeight: '60vh', display: 'grid', placeItems: 'center', bgcolor: '#F8FAFC' }}>
          <CircularProgress sx={{ color: '#2563EB' }} />
        </Box>
      </CandidateSiteLayout>
    );
  }

  return (
    <CandidateSiteLayout>
      <Box sx={{ minHeight: '100vh', bgcolor: '#F8FAFC', color: '#1E293B' }}>
        <Container maxWidth="xl" sx={{ py: { xs: 3, md: 4 } }}>
          <Button
            component={NextLink}
            href="/candidate/cv-builder"
            startIcon={<ArrowLeft size={16} />}
            sx={{ mb: 1.5, color: '#475569', textTransform: 'none' }}
          >
            Quay lại tạo CV
          </Button>
          <Box sx={{ mb: 3 }}>
            <Typography component="h1" sx={{ color: '#172554', fontSize: { xs: '1.7rem', sm: '2.1rem' }, fontWeight: 800, letterSpacing: '-0.045em' }}>
              Đánh giá CV bằng AI
            </Typography>
            <Typography sx={{ mt: 0.6, color: '#64748B' }}>
              Chọn CV và vị trí ứng tuyển để nhận phân tích, điểm mạnh và gợi ý cải thiện.
            </Typography>
          </Box>
          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}

          {cvs.length === 0 ? (
            <Paper elevation={0} sx={{ p: { xs: 2.5, sm: 3 }, border: '1px solid #E2E8F0', borderRadius: 3 }}>
              <Typography sx={{ color: '#172554', fontWeight: 750 }}>Bạn chưa có CV để đánh giá</Typography>
              <Typography variant="body2" sx={{ mt: 0.6, color: '#64748B' }}>
                Tạo và lưu CV trước, sau đó quay lại để nhận đánh giá phù hợp với công việc.
              </Typography>
              <Button
                component={NextLink}
                href="/candidate/cv-builder"
                variant="contained"
                sx={{ mt: 2, bgcolor: '#2563EB', textTransform: 'none' }}
              >
                Tạo CV
              </Button>
            </Paper>
          ) : (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'minmax(350px, 0.85fr) minmax(520px, 1.15fr)' }, gap: 2.5, alignItems: 'start' }}>
              <Box sx={{ display: 'grid', gap: 2 }}>
                <Paper elevation={0} sx={{ p: { xs: 2, sm: 2.5 }, border: '1px solid #E2E8F0', borderRadius: 3 }}>
                  <Typography sx={{ color: '#172554', fontWeight: 750 }}>Chọn hồ sơ cần đánh giá</Typography>
                  <Select
                    fullWidth
                    size="small"
                    value={selectedCvId}
                    onChange={(event) => {
                      setSelectedCvId(event.target.value);
                      setReview(null);
                      setConsentToReview(false);
                      setError(null);
                    }}
                    sx={{ mt: 1.5, bgcolor: '#FFFFFF' }}
                    aria-label="Chọn CV"
                  >
                    {cvs.map((cv) => (
                      <MenuItem key={cv.id} value={cv.id}>{cv.title}</MenuItem>
                    ))}
                  </Select>
                  <Select
                    fullWidth
                    size="small"
                    displayEmpty
                    value={selectedJobId}
                    onChange={(event) => {
                      setSelectedJobId(event.target.value);
                      setReview(null);
                      setConsentToReview(false);
                      setError(null);
                    }}
                    sx={{ mt: 1.25, bgcolor: '#FFFFFF' }}
                    aria-label="Chọn công việc"
                  >
                    <MenuItem value=""><em>Chọn công việc muốn ứng tuyển</em></MenuItem>
                    {jobs.map((job) => (
                      <MenuItem key={job.id} value={job.id}>
                        {job.title} · {job.organizationName || 'HireFlow'}
                      </MenuItem>
                    ))}
                  </Select>
                  {jobs.length === 0 && (
                    <Typography variant="caption" sx={{ display: 'block', mt: 0.75, color: '#B45309' }}>
                      Hiện chưa có công việc đang tuyển để đánh giá.
                    </Typography>
                  )}
                  <Alert severity="info" sx={{ mt: 1.5, borderRadius: 2 }}>
                    Nội dung nghề nghiệp và mô tả công việc sẽ được gửi tới OpenAI để tham khảo. Họ tên, liên hệ và địa điểm không được gửi; kết quả không đảm bảo tuyển dụng.
                  </Alert>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={consentToReview}
                        onChange={(event) => setConsentToReview(event.target.checked)}
                        size="small"
                      />
                    }
                    label={<Typography variant="body2" sx={{ color: '#475569' }}>Tôi đồng ý gửi nội dung nghề nghiệp để AI phân tích.</Typography>}
                    sx={{ mt: 0.5, alignItems: 'flex-start' }}
                  />
                  <Button
                    fullWidth
                    variant="contained"
                    startIcon={reviewing ? <CircularProgress size={15} color="inherit" /> : <Sparkles size={16} />}
                    disabled={reviewing || !selectedCvId || !selectedJobId || !consentToReview}
                    onClick={() => void handleReview()}
                    sx={{ mt: 0.75, py: 1.1, bgcolor: '#1D4ED8', fontWeight: 750, textTransform: 'none', '&:hover': { bgcolor: '#1E40AF' } }}
                  >
                    {reviewing ? 'Đang phân tích CV...' : 'Đánh giá CV với AI'}
                  </Button>
                </Paper>
                {review && <CandidateCvReviewPanel review={review} />}
              </Box>

              <Box sx={{ position: { lg: 'sticky' }, top: { lg: 24 }, minWidth: 0 }}>
                <Box sx={{ mb: 1.25 }}>
                  <Typography sx={{ color: '#172554', fontWeight: 750 }}>
                    Xem trước{selectedCv ? ` · ${selectedCv.title}` : ' CV'}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#64748B' }}>
                    Bản CV đã lưu · khổ giấy A4
                  </Typography>
                </Box>
                {selectedCv && (
                  <CandidateCvPreview content={selectedCv.content} template={selectedCv.template} />
                )}
              </Box>
            </Box>
          )}
        </Container>
        <Snackbar open={Boolean(toast)} autoHideDuration={3500} onClose={() => setToast('')} message={toast} />
      </Box>
    </CandidateSiteLayout>
  );
}

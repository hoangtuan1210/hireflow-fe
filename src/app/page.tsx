'use client';

import React, { FormEvent, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import dynamic from 'next/dynamic';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  Skeleton,
  Snackbar,
  TextField,
  Typography,
} from '@mui/material';
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock3,
  FileText,
  MessageCircle,
  MapPin,
  Search,
  UploadCloud,
  Wallet,
  X,
} from 'lucide-react';
import CandidateSiteLayout from '@/components/candidate/CandidateSiteLayout';
import CandidateCvTemplateGallery from '@/components/candidate/CandidateCvTemplateGallery';
import LocationPicker from '@/components/candidate/LocationPicker';
import { applicationService, SubmittedApplicationResponse } from '@/services/applicationService';
import { JobApiResponse, jobService } from '@/services/jobService';
import { saveCandidateJobSearch, useCandidateJobSearch } from '@/utils/candidateJobSearch';
import { jobContentToPlainText } from '@/utils/jobContent';
import { matchesLocationSearch } from '@/utils/locationSearch';
import { useAuthUser } from '@/hooks/useAuthUser';
import { isCandidateAccount } from '@/services/authService';

const EMPLOYMENT_TYPE_LABEL: Record<string, string> = {
  FULL_TIME: 'Toàn thời gian',
  PART_TIME: 'Bán thời gian',
  CONTRACT: 'Hợp đồng',
  INTERNSHIP: 'Thực tập',
};
const EMPLOYMENT_FILTERS = [
  { value: '', label: 'Tất cả hình thức' },
  { value: 'FULL_TIME', label: 'Toàn thời gian' },
  { value: 'PART_TIME', label: 'Bán thời gian' },
  { value: 'CONTRACT', label: 'Hợp đồng' },
  { value: 'INTERNSHIP', label: 'Thực tập' },
];

const MAX_RESUME_SIZE = 10 * 1024 * 1024;
const RESUME_FILE_TYPES = '.pdf,.doc,.docx';
const RichTextViewer = dynamic(() => import('@/components/common/RichTextViewer'), {
  ssr: false,
});

interface CareerArticle {
  category: string;
  title: string;
  summary: string;
  readTime: string;
  icon: React.ReactNode;
  points: string[];
}

const CAREER_ARTICLES: CareerArticle[] = [
  {
    category: 'HỒ SƠ ỨNG TUYỂN',
    title: 'CV nổi bật: tập trung vào kết quả',
    summary: 'Cách trình bày kinh nghiệm để nhà tuyển dụng nhanh chóng thấy được giá trị bạn mang lại.',
    readTime: '4 phút đọc',
    icon: <FileText size={19} />,
    points: [
      'Tùy chỉnh phần giới thiệu và kỹ năng theo yêu cầu của vị trí.',
      'Mô tả thành tựu bằng kết quả cụ thể thay vì chỉ liệt kê nhiệm vụ.',
      'Ưu tiên thông tin liên quan nhất ở đầu CV và giữ bố cục dễ đọc.',
    ],
  },
  {
    category: 'PHỎNG VẤN',
    title: 'Chuẩn bị phỏng vấn tự tin hơn',
    summary: 'Một quy trình chuẩn bị đơn giản giúp bạn kể câu chuyện nghề nghiệp mạch lạc.',
    readTime: '5 phút đọc',
    icon: <MessageCircle size={19} />,
    points: [
      'Tìm hiểu sản phẩm, đội ngũ và những yêu cầu chính của công việc.',
      'Chuẩn bị ví dụ thực tế theo bối cảnh, hành động và kết quả đạt được.',
      'Dành thời gian cuối buổi để hỏi về mục tiêu, kỳ vọng và cách làm việc của nhóm.',
    ],
  },
  {
    category: 'PHÁT TRIỂN SỰ NGHIỆP',
    title: 'Đánh giá một lời mời làm việc',
    summary: 'Nhìn tổng thể đãi ngộ, vai trò và môi trường để chọn cơ hội phù hợp lâu dài.',
    readTime: '3 phút đọc',
    icon: <Wallet size={19} />,
    points: [
      'So sánh tổng thu nhập, phúc lợi, thời gian làm việc và địa điểm.',
      'Làm rõ phạm vi công việc, người quản lý trực tiếp và tiêu chí thành công.',
      'Cân nhắc cơ hội học hỏi và con đường phát triển bên cạnh mức lương.',
    ],
  },
];

const FEATURED_BANNERS = [
  {
    image: '/careers/career-opportunity.svg',
    alt: 'Minh họa cơ hội nghề nghiệp trong môi trường văn phòng hiện đại',
    label: 'CƠ HỘI MỚI NHẤT',
    fallbackTitle: 'Bắt đầu hành trình nghề nghiệp mới',
    fallbackDescription: 'Khám phá những vị trí mới nhất đang chờ bạn ứng tuyển.',
  },
  {
    image: '/careers/interview-growth.svg',
    alt: 'Minh họa buổi phỏng vấn và trao đổi giữa ứng viên với nhà tuyển dụng',
    label: 'CÙNG BẠN PHÁT TRIỂN',
    fallbackTitle: 'Tìm nơi để phát huy thế mạnh',
    fallbackDescription: 'Khám phá công việc phù hợp với kỹ năng và kinh nghiệm của bạn.',
  },
  {
    image: '/careers/cv-career-path.svg',
    alt: 'Minh họa ứng viên chuẩn bị hồ sơ và tìm kiếm cơ hội trên máy tính',
    label: 'SẴN SÀNG ỨNG TUYỂN',
    fallbackTitle: 'Cơ hội tiếp theo bắt đầu từ một cú nhấp',
    fallbackDescription: 'Tìm việc, chuẩn bị CV và gửi hồ sơ trực tiếp trên HireFlow.',
  },
] as const;

const formatSalary = (job: JobApiResponse) => {
  const { salaryMin, salaryMax, currency = 'VND' } = job;
  if (!salaryMin && !salaryMax) return 'Thỏa thuận';
  const format = (amount: number) => currency === 'VND'
    ? `${(amount / 1_000_000).toLocaleString('vi-VN', { maximumFractionDigits: 0 })} triệu`
    : `${amount.toLocaleString('vi-VN')} ${currency}`;

  if (salaryMin && salaryMax) return `${format(salaryMin)} – ${format(salaryMax)}`;
  if (salaryMin) return `Từ ${format(salaryMin)}`;
  return `Đến ${format(salaryMax!)}`;
};

const formatDate = (date?: string) => {
  if (!date) return null;
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return null;
  return parsedDate.toLocaleDateString('vi-VN');
};

export default function HomePage() {
  const router = useRouter();
  const authUser = useAuthUser();
  const [jobs, setJobs] = useState<JobApiResponse[]>([]);
  const { keyword: searchTerm, location: locationTerm } = useCandidateJobSearch();
  const setSearchTerm = (keyword: string) => saveCandidateJobSearch(keyword, locationTerm);
  const setLocationTerm = (location: string) => saveCandidateJobSearch(searchTerm, location);
  const [employmentFilter, setEmploymentFilter] = useState('');
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [jobsError, setJobsError] = useState<string | null>(null);
  const [jobLoadAttempt, setJobLoadAttempt] = useState(0);
  const [selectedJob, setSelectedJob] = useState<JobApiResponse | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<CareerArticle | null>(null);
  const [activeBannerIndex, setActiveBannerIndex] = useState(0);
  const [bannerPaused, setBannerPaused] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [resume, setResume] = useState<File | null>(null);
  const [applicationError, setApplicationError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedApplication, setSubmittedApplication] = useState<SubmittedApplicationResponse | null>(null);
  const [toastOpen, setToastOpen] = useState(false);

  useEffect(() => {
    let active = true;
    jobService.getJobs()
      .then((response) => {
        if (!active) return;
        const list: JobApiResponse[] = Array.isArray(response.data) ? response.data : [];
        const publishedJobs = list.filter((job) => job.status === 'PUBLISHED');
        setJobs(publishedJobs);
        const applicationId = new URLSearchParams(window.location.search).get('apply');
        const applicationJob = publishedJobs.find((job) => job.id === applicationId);
        if (applicationJob) setSelectedJob(applicationJob);
      })
      .catch((error: unknown) => {
        if (!active) return;
        console.error('Lỗi khi tải tin tuyển dụng:', error);
        setJobsError('Chưa thể tải danh sách việc làm. Vui lòng thử lại.');
      })
      .finally(() => {
        if (active) setLoadingJobs(false);
      });

    return () => {
      active = false;
    };
  }, [jobLoadAttempt]);

  useEffect(() => {
    if (bannerPaused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const intervalId = window.setInterval(() => {
      setActiveBannerIndex((current) => (current + 1) % FEATURED_BANNERS.length);
    }, 2000);
    return () => window.clearInterval(intervalId);
  }, [bannerPaused]);

  useEffect(() => {
    const home = document.querySelector<HTMLElement>('[data-home-page]');
    if (!home) return;

    const targets = home.querySelectorAll<HTMLElement>('[data-scroll-reveal]');
    const revealImmediately = () => {
      targets.forEach((target) => target.classList.add('scroll-reveal-visible'));
    };

    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
      || !('IntersectionObserver' in window)
    ) {
      revealImmediately();
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('scroll-reveal-visible');
        observer.unobserve(entry.target);
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    });

    const observeTargets = (node: ParentNode) => {
      if (node instanceof HTMLElement && node.matches('[data-scroll-reveal]')) {
        if (!node.classList.contains('scroll-reveal-visible')) observer.observe(node);
      }

      node.querySelectorAll<HTMLElement>('[data-scroll-reveal]').forEach((target) => {
        if (!target.classList.contains('scroll-reveal-visible')) observer.observe(target);
      });
    };

    home.classList.add('scroll-reveal-ready');
    observeTargets(home);

    const mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) observeTargets(node);
        });
      });
    });
    mutationObserver.observe(home, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
      home.classList.remove('scroll-reveal-ready');
    };
  }, []);

  const retryLoadingJobs = () => {
    setJobsError(null);
    setLoadingJobs(true);
    setJobLoadAttempt((attempt) => attempt + 1);
  };

  const filteredJobs = useMemo(() => {
    const query = searchTerm.trim().toLocaleLowerCase('vi');
    const locationQuery = locationTerm.trim().toLocaleLowerCase('vi');

    return jobs.filter((job) => {
      const matchesQuery = !query || [
        job.title,
        job.location,
        job.experienceLevel,
        job.employmentType,
        EMPLOYMENT_TYPE_LABEL[job.employmentType],
        job.organizationName,
        ...(job.skills ?? []),
      ].some((value) => value?.toLocaleLowerCase('vi').includes(query));
      const matchesLocation = matchesLocationSearch(job.location, locationQuery);
      const matchesEmployment = !employmentFilter || job.employmentType === employmentFilter;

      return matchesQuery && matchesLocation && matchesEmployment;
    }
    );
  }, [employmentFilter, jobs, locationTerm, searchTerm]);

  const companyCount = useMemo(
    () => new Set(jobs.map((job) => job.organizationName?.trim()).filter(Boolean)).size,
    [jobs]
  );
  const locationCount = useMemo(
    () => new Set(jobs.map((job) => job.location?.trim()).filter(Boolean)).size,
    [jobs]
  );
  const suggestedSearches = useMemo(() => {
    const skillCounts = new Map<string, number>();
    jobs.forEach((job) => {
      (job.skills ?? []).forEach((skill) => {
        const normalizedSkill = skill.trim();
        if (normalizedSkill) {
          skillCounts.set(normalizedSkill, (skillCounts.get(normalizedSkill) ?? 0) + 1);
        }
      });
    });

    const popularSkills = Array.from(skillCounts)
      .sort((first, second) => second[1] - first[1])
      .slice(0, 5)
      .map(([value]) => ({ label: value, value, kind: 'keyword' as const }));
    if (popularSkills.length) return popularSkills;

    return EMPLOYMENT_FILTERS
      .filter((filter) => filter.value && jobs.some((job) => job.employmentType === filter.value))
      .slice(0, 5)
      .map((filter) => ({ label: filter.label, value: filter.value, kind: 'employment' as const }));
  }, [jobs]);

  const handleSuggestedSearch = (suggestion: (typeof suggestedSearches)[number]) => {
    setLocationTerm('');
    if (suggestion.kind === 'keyword') {
      setSearchTerm(suggestion.value);
      setEmploymentFilter('');
    } else {
      setSearchTerm('');
      setEmploymentFilter(suggestion.value);
    }
    document.getElementById('jobs')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const activeBanner = FEATURED_BANNERS[activeBannerIndex];
  const featuredJob = jobs[activeBannerIndex];

  const openApplication = (job: JobApiResponse) => {
    setSelectedJob(job);
    const candidateAccount = isCandidateAccount(authUser?.role);
    setFullName(candidateAccount ? authUser?.fullName ?? '' : '');
    setEmail(candidateAccount ? authUser?.email ?? '' : '');
    setPhone(candidateAccount ? authUser?.phone ?? '' : '');
    setCoverLetter('');
    setResume(null);
    setApplicationError(null);
    setSubmittedApplication(null);
  };

  const closeApplication = () => {
    if (submitting) return;
    setSelectedJob(null);
    setSubmittedApplication(null);
    if (new URLSearchParams(window.location.search).has('apply')) {
      window.history.replaceState(null, '', '/');
    }
  };

  const handleResumeChange = (file?: File) => {
    setApplicationError(null);
    if (!file) {
      setResume(null);
      return;
    }

    if (!/\.(pdf|doc|docx)$/i.test(file.name)) {
      setResume(null);
      setApplicationError('Vui lòng chọn CV định dạng PDF, DOC hoặc DOCX.');
      return;
    }
    if (file.size > MAX_RESUME_SIZE) {
      setResume(null);
      setApplicationError('Dung lượng CV không được vượt quá 10 MB.');
      return;
    }
    setResume(file);
  };

  const handleSubmitApplication = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedJob || !resume) {
      setApplicationError('Vui lòng đính kèm CV để tiếp tục.');
      return;
    }

    setApplicationError(null);
    setSubmitting(true);
    const formData = new FormData();
    formData.append('jobId', selectedJob.id);
    formData.append('fullName', fullName.trim());
    formData.append('email', email.trim());
    if (phone.trim()) formData.append('phone', phone.trim());
    if (coverLetter.trim()) formData.append('coverLetter', coverLetter.trim());
    formData.append('resume', resume);

    try {
      const response = await applicationService.submitApplication(formData);
      setSubmittedApplication(response);
      setToastOpen(true);
    } catch (error: unknown) {
      console.error('Lỗi khi nộp hồ sơ:', error);
      const message = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;
      setApplicationError(message || 'Không thể nộp hồ sơ. Vui lòng kiểm tra thông tin và thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <CandidateSiteLayout>
      <Box
        data-home-page
        sx={{
          bgcolor: '#F8FAFC',
          color: '#1E293B',
          '& .MuiButton-root, & .MuiButtonBase-root, & .MuiChip-root, & .MuiPaper-root, & .MuiCard-root, & .MuiOutlinedInput-root, & .MuiAvatar-root, & .MuiAlert-root': {
            borderRadius: 0,
          },
          '&.scroll-reveal-ready [data-scroll-reveal]': {
            opacity: 0,
            transform: 'translate3d(0, 24px, 0)',
            transition: 'opacity 560ms ease, transform 560ms cubic-bezier(0.2, 0.65, 0.3, 1)',
          },
          '&.scroll-reveal-ready [data-scroll-reveal].scroll-reveal-visible': {
            opacity: 1,
            transform: 'translate3d(0, 0, 0)',
          },
          '&.scroll-reveal-ready [data-scroll-reveal-delay="1"]': {
            transitionDelay: '100ms',
          },
          '&.scroll-reveal-ready [data-scroll-reveal-delay="2"]': {
            transitionDelay: '200ms',
          },
          '@media (prefers-reduced-motion: reduce)': {
            '&.scroll-reveal-ready [data-scroll-reveal]': {
              opacity: 1,
              transform: 'none',
              transition: 'none',
            },
          },
        }}
      >

      <Box
        component="main"
        data-scroll-reveal
        sx={{
          position: 'relative',
          overflow: 'hidden',
          color: '#FFFFFF',
          backgroundColor: '#123F85',
          backgroundImage: [
            'linear-gradient(115deg, rgba(10,48,105,0.98) 0%, rgba(21,83,166,0.98) 62%, rgba(29,100,202,0.98) 100%)',
            'repeating-linear-gradient(128deg, transparent 0, transparent 230px, rgba(255,255,255,0.055) 231px, rgba(255,255,255,0.055) 330px, transparent 331px, transparent 450px)',
          ].join(','),
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ pt: { xs: 5, md: 6 }, pb: { xs: 4, md: 4.5 }, textAlign: 'center' }}>
            <Typography
              component="h1"
              sx={{
                fontSize: { xs: '2rem', sm: '2.65rem', md: '3.1rem' },
                fontWeight: 800,
                lineHeight: 1.14,
                letterSpacing: '-0.05em',
                color: '#FFFFFF',
              }}
            >
              Tìm việc phù hợp, bắt đầu hành trình mới
            </Typography>
            <Typography
              sx={{
                mt: 1,
                color: 'rgba(255,255,255,0.82)',
                fontSize: { xs: '0.9rem', sm: '1rem' },
              }}
            >
              Khám phá cơ hội nghề nghiệp và ứng tuyển trực tiếp trên HireFlow.
            </Typography>

            <Box
              component="form"
              onSubmit={(event) => {
                event.preventDefault();
                const params = new URLSearchParams();
                if (searchTerm.trim()) params.set('keyword', searchTerm.trim());
                if (locationTerm.trim()) params.set('location', locationTerm.trim());
                saveCandidateJobSearch(searchTerm.trim(), locationTerm.trim());
                setEmploymentFilter('');
                router.push(`/careers/jobs${params.size ? `?${params.toString()}` : ''}`);
              }}
              sx={{
                maxWidth: 940,
                mx: 'auto',
                mt: { xs: 3, md: 3.5 },
                p: { xs: 1, sm: 1.25 },
                display: 'flex',
                flexDirection: { xs: 'column', md: 'row' },
                alignItems: 'stretch',
                gap: { xs: 0.75, md: 0.5 },
                bgcolor: '#FFFFFF',
                border: '1px solid rgba(255,255,255,0.65)',
                borderRadius: 0,
                boxShadow: '0 14px 34px rgba(4,24,58,0.24)',
                '& .MuiOutlinedInput-root': {
                  minHeight: 48,
                  borderRadius: 0,
                  '& fieldset': { borderColor: 'transparent' },
                  '&:hover fieldset': { borderColor: '#DBEAFE' },
                  '&.Mui-focused fieldset': { borderColor: '#2563EB' },
                },
              }}
            >
              <TextField
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Tên công việc hoặc từ khóa..."
                aria-label="Tìm theo tên công việc"
                size="small"
                fullWidth
                sx={{ flex: 1.4 }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search size={18} color="#2563EB" />
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', md: 'block' }, my: 0.6, borderColor: '#E2E8F0' }} />
              <LocationPicker
                value={locationTerm}
                onChange={setLocationTerm}
              />
              <Button
                type="submit"
                variant="contained"
                endIcon={<Search size={16} />}
                sx={{
                  minWidth: { md: 148 },
                  px: 2.5,
                  py: 1,
                  bgcolor: '#1D6FE2',
                  border: '1px solid #1D6FE2',
                  borderRadius: 0,
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  '&:hover': { bgcolor: '#1558B0', borderColor: '#1558B0' },
                }}
              >
                Tìm việc làm
              </Button>
            </Box>

            {suggestedSearches.length > 0 && (
              <Box sx={{ mt: 1.75, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                <Typography variant="caption" sx={{ mr: 0.25, color: 'rgba(255,255,255,0.8)', fontWeight: 600 }}>
                  Gợi ý:
                </Typography>
                {suggestedSearches.map((suggestion) => (
                  <Chip
                    key={`${suggestion.kind}-${suggestion.value}`}
                    clickable
                    label={suggestion.label}
                    onClick={() => handleSuggestedSearch(suggestion)}
                    sx={{
                      color: '#FFFFFF',
                      bgcolor: 'rgba(255,255,255,0.10)',
                      border: '1px solid rgba(255,255,255,0.24)',
                      '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' },
                    }}
                  />
                ))}
              </Box>
            )}

            <Box
              sx={{
                maxWidth: 850,
                mx: 'auto',
                mt: { xs: 3.5, md: 4 },
                pt: 1.75,
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
                borderTop: '1px solid rgba(255,255,255,0.22)',
              }}
            >
              {[
                { label: 'Việc làm đang tuyển', value: loadingJobs ? '—' : jobs.length.toLocaleString('vi-VN') },
                { label: 'Doanh nghiệp tuyển dụng', value: loadingJobs ? '—' : companyCount.toLocaleString('vi-VN') },
                { label: 'Địa điểm làm việc', value: loadingJobs ? '—' : locationCount.toLocaleString('vi-VN') },
              ].map((metric, index) => (
                <Box
                  key={metric.label}
                  sx={{
                    py: { xs: 1.25, sm: 0.5 },
                    borderRight: { xs: 'none', sm: index < 2 ? '1px solid rgba(255,255,255,0.2)' : 'none' },
                  }}
                >
                  <Typography sx={{ fontSize: { xs: '1.4rem', sm: '1.65rem' }, fontWeight: 800, lineHeight: 1.15, color: '#FFFFFF' }}>
                    {metric.value}
                  </Typography>
                  <Typography variant="caption" sx={{ mt: 0.4, display: 'block', color: 'rgba(255,255,255,0.78)' }}>
                    {metric.label}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        </Container>
      </Box>

      <Box
        component="section"
        data-scroll-reveal
        role="region"
        aria-roledescription="carousel"
        aria-label="Cơ hội nổi bật"
        onMouseEnter={() => setBannerPaused(true)}
        onMouseLeave={() => setBannerPaused(false)}
        onFocus={() => setBannerPaused(true)}
        onBlur={(event) => {
          const nextTarget = event.relatedTarget;
          if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
            setBannerPaused(false);
          }
        }}
        sx={{ py: { xs: 3, md: 4 }, bgcolor: '#F1F5F9' }}
      >
        <Container maxWidth="lg">
          <Card
            elevation={0}
            sx={{
              minHeight: { xs: 360, md: 300 },
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
              overflow: 'hidden',
              borderRadius: 0,
              border: '1px solid #DBEAFE',
              bgcolor: '#FFFFFF',
              boxShadow: '0 8px 26px rgba(15,23,42,0.06)',
            }}
          >
            <Box
              sx={{
                minWidth: 0,
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: '0.9fr 1.1fr' },
                gridColumn: '1 / -1',
              }}
            >
              <CardContent
                aria-live={bannerPaused ? 'polite' : 'off'}
                sx={{
                  p: { xs: 2.5, sm: 3.5 },
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  justifyContent: 'center',
                }}
              >
                <Chip
                  label={featuredJob ? activeBanner.label : 'HIREFLOW CAREERS'}
                  size="small"
                  sx={{ bgcolor: '#DBEAFE', color: '#1E40AF', fontWeight: 750, letterSpacing: '0.04em' }}
                />
                <Typography component="h2" sx={{ mt: 1.5, fontSize: { xs: '1.35rem', sm: '1.75rem' }, fontWeight: 800, lineHeight: 1.25, color: '#172554' }}>
                  {featuredJob?.title ?? activeBanner.fallbackTitle}
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.75, color: '#475569' }}>
                  {featuredJob
                    ? `${featuredJob.organizationName || 'Nhà tuyển dụng'}${featuredJob.location ? ` · ${featuredJob.location}` : ''}`
                    : activeBanner.fallbackDescription}
                </Typography>
                {featuredJob ? (
                  <Button
                    onClick={() => openApplication(featuredJob)}
                    variant="contained"
                    endIcon={<ArrowRight size={15} />}
                    sx={{ mt: 2, bgcolor: '#2563EB', '&:hover': { bgcolor: '#1D4ED8' } }}
                  >
                    Ứng tuyển ngay
                  </Button>
                ) : (
                  <Button
                    component={NextLink}
                    href="/careers/jobs"
                    variant="contained"
                    endIcon={<ArrowRight size={15} />}
                    sx={{ mt: 2, bgcolor: '#2563EB', '&:hover': { bgcolor: '#1D4ED8' } }}
                  >
                    Khám phá việc làm
                  </Button>
                )}
              </CardContent>

              <Box
                sx={{
                  minHeight: { xs: 150, md: 300 },
                  position: 'relative',
                  overflow: 'hidden',
                  bgcolor: '#DCEBFF',
                }}
              >
                <Box
                  component="img"
                  src={activeBanner.image}
                  alt={activeBanner.alt}
                  draggable={false}
                  key={activeBannerIndex}
                  sx={{
                    width: '100%',
                    height: '100%',
                    minHeight: { xs: 150, md: 300 },
                    display: 'block',
                    objectFit: 'cover',
                    animation: 'bannerFade .35s ease',
                    '@keyframes bannerFade': {
                      from: { opacity: 0.55, transform: 'translateY(3px)' },
                      to: { opacity: 1, transform: 'translateY(0)' },
                    },
                    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
                  }}
                />
                <IconButton
                  aria-label="Banner trước"
                  onClick={() => setActiveBannerIndex((current) => (current + FEATURED_BANNERS.length - 1) % FEATURED_BANNERS.length)}
                  sx={{
                    position: 'absolute',
                    top: '50%',
                    left: 1,
                    transform: 'translateY(-50%)',
                    color: '#FFFFFF',
                    bgcolor: 'rgba(15,45,91,0.55)',
                    '&:hover': { bgcolor: 'rgba(15,45,91,0.78)' },
                  }}
                >
                  <ChevronLeft size={20} />
                </IconButton>
                <IconButton
                  aria-label="Banner tiếp theo"
                  onClick={() => setActiveBannerIndex((current) => (current + 1) % FEATURED_BANNERS.length)}
                  sx={{
                    position: 'absolute',
                    top: '50%',
                    right: 1,
                    transform: 'translateY(-50%)',
                    color: '#FFFFFF',
                    bgcolor: 'rgba(15,45,91,0.55)',
                    '&:hover': { bgcolor: 'rgba(15,45,91,0.78)' },
                  }}
                >
                  <ChevronRight size={20} />
                </IconButton>
                <Box sx={{ position: 'absolute', right: 1.5, bottom: 1.25, display: 'flex', gap: 0.5 }}>
                  {FEATURED_BANNERS.map((banner, index) => (
                    <IconButton
                      key={banner.image}
                      aria-label={`Hiển thị banner ${index + 1}`}
                      aria-pressed={activeBannerIndex === index}
                      onClick={() => setActiveBannerIndex(index)}
                      sx={{
                        p: 0.45,
                        color: '#FFFFFF',
                        bgcolor: activeBannerIndex === index ? 'rgba(255,255,255,0.92)' : 'rgba(15,45,91,0.42)',
                        '&:hover': { bgcolor: 'rgba(255,255,255,0.9)' },
                      }}
                    >
                      <Box
                        component="span"
                        sx={{
                          width: 7,
                          height: 7,
                          borderRadius: '50%',
                          bgcolor: activeBannerIndex === index ? '#1D4ED8' : '#FFFFFF',
                        }}
                      />
                    </IconButton>
                  ))}
                </Box>
              </Box>
            </Box>
          </Card>
        </Container>
      </Box>

      <Container id="jobs" data-scroll-reveal maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { md: 'flex-end' },
            justifyContent: 'space-between',
            gap: 2.5,
            mb: 4,
          }}
        >
          <Box>
            <Typography variant="overline" sx={{ color: '#1D4ED8', fontWeight: 700, letterSpacing: '0.12em' }}>
              CƠ HỘI NGHỀ NGHIỆP
            </Typography>
            <Typography component="h2" sx={{ mt: 0.5, fontSize: { xs: '1.8rem', sm: '2.25rem' }, fontWeight: 750, letterSpacing: '-0.05em', color: '#172554' }}>
              Vị trí đang tuyển
            </Typography>
            <Typography sx={{ mt: 1, color: '#64748B' }}>
              {filteredJobs.length} / {jobs.length} cơ hội phù hợp với tiêu chí của bạn
            </Typography>
          </Box>
          <Chip
            icon={<BriefcaseBusiness size={15} />}
            label={`${jobs.length} việc làm`}
            sx={{ bgcolor: '#DBEAFE', color: '#1E40AF', fontWeight: 700, borderRadius: 2, height: 38 }}
          />
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 3.5 }}>
          <Typography variant="body2" sx={{ mr: 0.5, color: '#64748B', fontWeight: 600 }}>
            Hình thức:
          </Typography>
          {EMPLOYMENT_FILTERS.map((filter) => {
            const active = employmentFilter === filter.value;
            return (
              <Chip
                key={filter.value || 'all'}
                clickable
                label={filter.label}
                onClick={() => setEmploymentFilter(filter.value)}
                variant={active ? 'filled' : 'outlined'}
                sx={{
                  bgcolor: active ? '#2563EB' : '#FFFFFF',
                  color: active ? '#FFFFFF' : '#64748B',
                  borderColor: active ? '#2563EB' : '#DBEAFE',
                  fontWeight: active ? 700 : 500,
                  '&:hover': { bgcolor: active ? '#1D4ED8' : '#EFF6FF' },
                }}
              />
            );
          })}
        </Box>

        {jobsError && (
          <Alert
            severity="error"
            action={<Button color="inherit" size="small" onClick={retryLoadingJobs}>Thử lại</Button>}
            sx={{ mb: 3, borderRadius: 2 }}
          >
            {jobsError}
          </Alert>
        )}

        {loadingJobs ? (
          <Grid container spacing={2.5}>
            {[1, 2, 3].map((item) => (
              <Grid key={item} size={{ xs: 12, md: 6, lg: 4 }}>
                <Card sx={{ p: 2.5, borderRadius: 3, border: '1px solid #E2E8F0', boxShadow: 'none' }}>
                  <Skeleton width="65%" height={26} />
                  <Skeleton width="45%" height={20} sx={{ mt: 1 }} />
                  <Skeleton height={60} sx={{ mt: 2 }} />
                  <Skeleton width="80%" height={34} sx={{ mt: 2 }} />
                </Card>
              </Grid>
            ))}
          </Grid>
        ) : filteredJobs.length > 0 ? (
          <Grid container spacing={2.5}>
            {filteredJobs.map((job, index) => (
              <Grid
                key={job.id}
                data-scroll-reveal
                data-scroll-reveal-delay={index % 3}
                size={{ xs: 12, md: 6, lg: 4 }}
              >
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: 3,
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 2px 6px rgba(28,25,23,0.025)',
                    transition: 'transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease',
                    '&:hover': {
                      transform: 'translateY(-3px)',
                      borderColor: '#93C5FD',
                      boxShadow: '0 14px 30px rgba(37,99,235,0.09)',
                    },
                  }}
                >
                  <CardContent sx={{ p: 2.5, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
                      <Box>
                        <Typography sx={{ fontSize: '1.05rem', fontWeight: 700, color: '#172554', lineHeight: 1.4 }}>
                          {job.title}
                        </Typography>
                        <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 0.75, color: '#64748B' }}>
                          <Building2 size={14} />
                          <Typography variant="caption">{job.organizationName || 'Nhà tuyển dụng'}</Typography>
                        </Box>
                      </Box>
                      <Avatar sx={{ width: 40, height: 40, bgcolor: '#DBEAFE', color: '#1E40AF', borderRadius: 2, fontWeight: 700 }}>
                        {job.organizationName?.slice(0, 1).toUpperCase() ?? 'H'}
                      </Avatar>
                    </Box>

                    <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {job.location && (
                        <Chip icon={<MapPin size={13} />} label={job.location} size="small" sx={{ bgcolor: '#EFF6FF', color: '#475569', borderRadius: 1.5 }} />
                      )}
                      {job.employmentType && (
                        <Chip label={EMPLOYMENT_TYPE_LABEL[job.employmentType] ?? job.employmentType} size="small" sx={{ bgcolor: '#EFF6FF', color: '#475569', borderRadius: 1.5 }} />
                      )}
                    </Box>

                    <Typography
                      variant="body2"
                      sx={{
                        mt: 2,
                        color: '#64748B',
                        lineHeight: 1.7,
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        minHeight: 72,
                      }}
                    >
                      {jobContentToPlainText(job.description)}
                    </Typography>

                    <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 0.75, color: '#64748B' }}>
                      <BriefcaseBusiness size={14} />
                      <Typography variant="caption">{job.experienceLevel || 'Chào đón mọi cấp độ kinh nghiệm'}</Typography>
                    </Box>
                    {job.deadline && (
                      <Box sx={{ mt: 0.75, display: 'flex', alignItems: 'center', gap: 0.75, color: '#64748B' }}>
                        <CalendarDays size={14} />
                        <Typography variant="caption">Hạn ứng tuyển: {formatDate(job.deadline)}</Typography>
                      </Box>
                    )}

                    {job.skills && job.skills.length > 0 && (
                      <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                        {job.skills.slice(0, 4).map((skill) => (
                          <Chip key={skill} label={skill} size="small" variant="outlined" sx={{ borderColor: '#DBEAFE', color: '#64748B', fontSize: '0.7rem' }} />
                        ))}
                        {job.skills.length > 4 && (
                          <Chip label={`+${job.skills.length - 4}`} size="small" variant="outlined" sx={{ borderColor: '#DBEAFE', color: '#64748B' }} />
                        )}
                      </Box>
                    )}

                    <Divider sx={{ my: 2.25, borderColor: '#E2E8F0' }} />
                    <Box sx={{ mt: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                      <Typography variant="body2" sx={{ color: '#1D4ED8', fontWeight: 750 }}>
                        {formatSalary(job)}
                      </Typography>
                      <Button
                        onClick={() => openApplication(job)}
                        variant="contained"
                        size="small"
                        endIcon={<ArrowRight size={14} />}
                        sx={{
                          bgcolor: '#2563EB',
                          borderRadius: 1.75,
                          px: 1.5,
                          fontWeight: 700,
                          '&:hover': { bgcolor: '#1D4ED8' },
                        }}
                      >
                        Ứng tuyển
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        ) : (
          <Box
            sx={{
              py: 9,
              px: 2,
              textAlign: 'center',
              bgcolor: '#FFFFFF',
              border: '1px dashed #BFDBFE',
              borderRadius: 3,
            }}
          >
            <Search size={28} color="#A8A29E" />
            <Typography sx={{ mt: 1.5, fontWeight: 650, color: '#1E3A8A' }}>
              {jobs.length === 0 ? 'Hiện chưa có vị trí đang tuyển' : 'Không tìm thấy vị trí phù hợp'}
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.5, color: '#64748B' }}>
              {jobs.length === 0 ? 'Vui lòng quay lại sau để xem cơ hội mới.' : 'Thử từ khóa hoặc địa điểm khác.'}
            </Typography>
          </Box>
        )}
      </Container>

      <Box
        component="section"
        data-scroll-reveal
        aria-labelledby="cv-templates-title"
        sx={{ py: { xs: 5, md: 7 }, bgcolor: '#FFFFFF', borderTop: '1px solid #E2E8F0' }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              mb: 3,
              display: 'flex',
              alignItems: { sm: 'flex-end' },
              justifyContent: 'space-between',
              gap: 2,
              flexWrap: 'wrap',
            }}
          >
            <Box sx={{ maxWidth: 650 }}>
              <Typography
                id="cv-templates-title"
                component="h2"
                sx={{ color: '#172554', fontSize: { xs: '1.6rem', sm: '2rem' }, fontWeight: 750, letterSpacing: '-0.04em' }}
              >
                Mẫu CV chuẩn cho mọi ngành nghề
              </Typography>
              <Typography sx={{ mt: 0.75, color: '#64748B', lineHeight: 1.65 }}>
                Chọn bố cục chuyên nghiệp, dễ đọc và phù hợp với từng vị trí ứng tuyển. Chỉnh sửa online và tải PDF miễn phí.
              </Typography>
            </Box>
            <Button
              component={NextLink}
              href="/candidate/cv-builder"
              endIcon={<ArrowRight size={16} />}
              sx={{ flexShrink: 0, color: '#1D4ED8', fontWeight: 700, textTransform: 'none' }}
            >
              Xem tất cả mẫu
            </Button>
          </Box>
          <CandidateCvTemplateGallery layout="carousel" />
        </Container>
      </Box>

      <Box
        component="section"
        data-scroll-reveal
        aria-labelledby="candidate-journey-title"
        sx={{ py: { xs: 6, md: 8 }, bgcolor: '#FFFFFF', borderTop: '1px solid #E2E8F0' }}
      >
        <Container maxWidth="lg">
          <Box sx={{ maxWidth: 680, mb: 3.5 }}>
            <Typography variant="overline" sx={{ color: '#1D4ED8', fontWeight: 700, letterSpacing: '0.12em' }}>
              BẮT ĐẦU CÙNG HIREFLOW
            </Typography>
            <Typography
              id="candidate-journey-title"
              component="h2"
              sx={{ mt: 0.5, fontSize: { xs: '1.7rem', sm: '2.1rem' }, fontWeight: 750, letterSpacing: '-0.05em', color: '#172554' }}
            >
              Từ tìm việc đến theo dõi hồ sơ, tất cả ở một nơi
            </Typography>
            <Typography sx={{ mt: 1, color: '#64748B', lineHeight: 1.7 }}>
              Khám phá cơ hội, ứng tuyển trực tiếp và chủ động cập nhật hành trình nghề nghiệp của bạn.
            </Typography>
          </Box>

          <Grid container spacing={2}>
            {[
              {
                number: '01',
                icon: <Search size={20} />,
                title: 'Tìm cơ hội phù hợp',
                description: 'Lọc việc làm theo từ khóa, địa điểm và hình thức làm việc để nhanh chóng tìm thấy vị trí phù hợp.',
                href: '/careers/jobs',
                action: 'Khám phá việc làm',
              },
              {
                number: '02',
                icon: <FileText size={20} />,
                title: 'Ứng tuyển trực tuyến',
                description: 'Gửi thông tin ứng viên và CV trực tiếp đến nhà tuyển dụng ngay trên HireFlow.',
                href: '/careers/jobs',
                action: 'Chọn việc để ứng tuyển',
              },
              {
                number: '03',
                icon: <CheckCircle2 size={20} />,
                title: 'Theo dõi tiến trình',
                description: 'Đăng nhập tài khoản ứng viên để xem cập nhật về các hồ sơ đã gửi.',
                href: '/candidate/login',
                action: 'Vào tài khoản ứng viên',
              },
            ].map((step, index) => (
              <Grid
                key={step.number}
                data-scroll-reveal
                data-scroll-reveal-delay={index}
                size={{ xs: 12, md: 4 }}
              >
                <Card
                  elevation={0}
                  sx={{ height: '100%', border: '1px solid #DBEAFE', bgcolor: '#FFFFFF', boxShadow: '0 4px 14px rgba(37,99,235,0.04)' }}
                >
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box sx={{ width: 44, height: 44, display: 'grid', placeItems: 'center', bgcolor: '#DBEAFE', color: '#1D4ED8' }}>
                        {step.icon}
                      </Box>
                      <Typography sx={{ color: '#93C5FD', fontWeight: 800, fontSize: '1.4rem' }}>
                        {step.number}
                      </Typography>
                    </Box>
                    <Typography component="h3" sx={{ mt: 2, fontSize: '1.08rem', fontWeight: 750, color: '#172554' }}>
                      {step.title}
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 0.75, minHeight: 68, color: '#64748B', lineHeight: 1.7 }}>
                      {step.description}
                    </Typography>
                    <Button
                      component={NextLink}
                      href={step.href}
                      size="small"
                      endIcon={<ArrowRight size={14} />}
                      sx={{ mt: 1, px: 0, color: '#1D4ED8', fontWeight: 700, textTransform: 'none' }}
                    >
                      {step.action}
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          <Box
            sx={{
              mt: 3,
              p: { xs: 2.5, sm: 3 },
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { sm: 'center' },
              justifyContent: 'space-between',
              gap: 2,
              bgcolor: '#123F85',
              color: '#FFFFFF',
            }}
          >
            <Box>
              <Typography component="h3" sx={{ fontWeight: 750, fontSize: '1.15rem' }}>
                Đang tuyển dụng?
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5, color: 'rgba(255,255,255,0.82)' }}>
                Quản lý tin tuyển dụng và theo dõi ứng viên trong HireFlow.
              </Typography>
            </Box>
            <Button
              component={NextLink}
              href="/login"
              variant="outlined"
              endIcon={<ArrowUpRight size={15} />}
              sx={{ flexShrink: 0, borderColor: 'rgba(255,255,255,0.7)', color: '#FFFFFF', '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255,255,255,0.08)' } }}
            >
              Dành cho nhà tuyển dụng
            </Button>
          </Box>
        </Container>
      </Box>

      <Box
        component="section"
        data-scroll-reveal
        id="career-guides"
        aria-labelledby="career-guides-title"
        sx={{ py: { xs: 6, md: 8 }, bgcolor: '#EFF6FF', borderTop: '1px solid #DBEAFE' }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              mb: 3.5,
              display: 'flex',
              alignItems: { sm: 'flex-end' },
              justifyContent: 'space-between',
              gap: 2,
              flexWrap: 'wrap',
            }}
          >
            <Box>
              <Typography variant="overline" sx={{ color: '#1D4ED8', fontWeight: 700, letterSpacing: '0.12em' }}>
                CẨM NANG NGHỀ NGHIỆP
              </Typography>
              <Typography
                id="career-guides-title"
                component="h2"
                sx={{ mt: 0.5, fontSize: { xs: '1.7rem', sm: '2.1rem' }, fontWeight: 750, letterSpacing: '-0.05em', color: '#172554' }}
              >
                Chuẩn bị tốt hơn cho bước tiếp theo
              </Typography>
              <Typography sx={{ mt: 1, color: '#64748B' }}>
                Một vài hướng dẫn ngắn giúp bạn tự tin trong hành trình tìm việc.
              </Typography>
            </Box>
            <Chip
              icon={<FileText size={15} />}
              label="Góc chia sẻ"
              sx={{ bgcolor: '#FFFFFF', color: '#1E40AF', border: '1px solid #DBEAFE', fontWeight: 650 }}
            />
          </Box>

          <Grid container spacing={2.25}>
            {CAREER_ARTICLES.map((article, index) => (
              <Grid
                key={article.title}
                data-scroll-reveal
                data-scroll-reveal-delay={index}
                size={{ xs: 12, md: 4 }}
              >
                  <Card
                  component="button"
                  type="button"
                  onClick={() => setSelectedArticle(article)}
                  sx={{
                    width: '100%',
                    height: '100%',
                    p: 0,
                    textAlign: 'left',
                    cursor: 'pointer',
                    borderRadius: 3,
                    border: '1px solid #DBEAFE',
                    boxShadow: '0 4px 14px rgba(37,99,235,0.04)',
                    transition: 'transform .18s ease, box-shadow .18s ease, border-color .18s ease',
                    '&:hover': {
                      transform: 'translateY(-3px)',
                      borderColor: '#93C5FD',
                      boxShadow: '0 14px 28px rgba(37,99,235,0.1)',
                    },
                    '&:focus-visible': {
                      outline: '3px solid #93C5FD',
                      outlineOffset: 2,
                    },
                  }}
                >
                  <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 2.5 }}>
                      <Avatar sx={{ width: 40, height: 40, bgcolor: '#DBEAFE', color: '#1D4ED8', borderRadius: 2 }}>
                        {article.icon}
                      </Avatar>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#64748B' }}>
                        <Clock3 size={14} />
                        <Typography variant="caption">{article.readTime}</Typography>
                      </Box>
                    </Box>
                    <Typography variant="overline" sx={{ color: '#1D4ED8', fontSize: '0.67rem', fontWeight: 700, letterSpacing: '0.08em' }}>
                      {article.category}
                    </Typography>
                    <Typography component="h3" sx={{ mt: 0.5, fontSize: '1.08rem', fontWeight: 750, lineHeight: 1.4, color: '#172554' }}>
                      {article.title}
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 1, minHeight: 48, color: '#64748B', lineHeight: 1.65 }}>
                      {article.summary}
                    </Typography>
                    <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 0.75, color: '#1D4ED8', fontWeight: 700 }}>
                      <Typography variant="body2" sx={{ color: 'inherit', fontWeight: 700 }}>Đọc hướng dẫn</Typography>
                      <ArrowUpRight size={15} />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      <Dialog
        open={selectedArticle !== null}
        onClose={() => setSelectedArticle(null)}
        fullWidth
        maxWidth="sm"
        slotProps={{
          paper: {
            sx: {
              borderRadius: 0,
              '& .MuiButton-root, & .MuiButtonBase-root, & .MuiChip-root, & .MuiCard-root, & .MuiOutlinedInput-root, & .MuiAvatar-root': {
                borderRadius: 0,
              },
            },
          },
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Typography variant="overline" sx={{ color: '#1D4ED8', fontWeight: 700, letterSpacing: '0.1em' }}>
            {selectedArticle?.category}
          </Typography>
          <Typography component="h2" sx={{ mt: 0.4, fontSize: '1.35rem', fontWeight: 750, lineHeight: 1.35, color: '#172554' }}>
            {selectedArticle?.title}
          </Typography>
        </DialogTitle>
        <DialogContent dividers>
          <DialogContentText sx={{ color: '#475569', lineHeight: 1.7 }}>
            {selectedArticle?.summary}
          </DialogContentText>
          <Typography sx={{ mt: 2.5, fontWeight: 700, color: '#172554' }}>
            Gợi ý bạn có thể áp dụng
          </Typography>
          <Box component="ul" sx={{ pl: 2.5, mb: 0 }}>
            {selectedArticle?.points.map((point) => (
              <Typography
                key={point}
                component="li"
                variant="body2"
                sx={{ mt: 1, pl: 0.5, color: '#475569', lineHeight: 1.7 }}
              >
                {point}
              </Typography>
            ))}
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setSelectedArticle(null)} sx={{ color: '#475569' }}>
            Đóng
          </Button>
          <Button
            component={NextLink}
            href="/careers/jobs"
            variant="contained"
            endIcon={<ArrowRight size={15} />}
            onClick={() => setSelectedArticle(null)}
            sx={{ bgcolor: '#2563EB', '&:hover': { bgcolor: '#1D4ED8' } }}
          >
            Tìm việc phù hợp
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(selectedJob)}
        onClose={closeApplication}
        fullWidth
        maxWidth="md"
        scroll="paper"
        slotProps={{
          paper: {
            sx: {
              borderRadius: { xs: 3, sm: 4 },
              m: { xs: 1, sm: 3 },
              overflow: 'hidden',
              boxShadow: '0 24px 80px rgba(15, 23, 42, 0.22)',
            },
          },
        }}
      >
        <DialogTitle sx={{ px: { xs: 2.5, sm: 3.5 }, pt: 3, pb: 2, borderBottom: '1px solid #E2E8F0' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2 }}>
            <Box>
              <Typography variant="overline" sx={{ color: '#1D4ED8', fontWeight: 700, letterSpacing: '0.1em' }}>
                ỨNG TUYỂN
              </Typography>
              <Typography sx={{ mt: 0.5, fontSize: { xs: '1.25rem', sm: '1.5rem' }, fontWeight: 700, lineHeight: 1.3, letterSpacing: '-0.04em', color: '#172554' }}>
                {selectedJob?.title}
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5, color: '#64748B' }}>
                {selectedJob?.organizationName || 'HireFlow'}
                {selectedJob?.location ? ` · ${selectedJob.location}` : ''}
              </Typography>
            </Box>
            <IconButton onClick={closeApplication} disabled={submitting} aria-label="Đóng">
              <X size={18} />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent dividers sx={{ px: { xs: 2, sm: 3.5 }, py: { xs: 2, sm: 3 }, bgcolor: '#F5F8FF' }}>
          {submittedApplication ? (
            <Box sx={{ py: { xs: 4, sm: 7 }, textAlign: 'center' }}>
              <Avatar sx={{ width: 58, height: 58, mx: 'auto', bgcolor: '#DCFCE7', color: '#15803D' }}>
                <CheckCircle2 size={28} />
              </Avatar>
              <Typography sx={{ mt: 2, fontSize: '1.35rem', fontWeight: 700, color: '#172554' }}>
                Hồ sơ đã được gửi
              </Typography>
              <Typography sx={{ mt: 1, color: '#64748B' }}>
                Cảm ơn bạn đã ứng tuyển. Nhà tuyển dụng sẽ xem hồ sơ của bạn.
              </Typography>
              <Typography variant="caption" sx={{ display: 'block', mt: 2, color: '#A8A29E' }}>
                Mã hồ sơ: {submittedApplication.id}
              </Typography>
            </Box>
          ) : (
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 5 }}>
                <Card elevation={0} sx={{ p: { xs: 2, sm: 2.5 }, border: '1px solid #DBEAFE', borderRadius: 3, bgcolor: '#FFFFFF', boxShadow: '0 8px 24px rgba(37, 99, 235, 0.06)' }}>
                  <Typography variant="overline" sx={{ color: '#2563EB', fontWeight: 750, letterSpacing: '0.08em' }}>
                    THÔNG TIN CÔNG VIỆC
                  </Typography>
                  <Divider sx={{ my: 1.25, borderColor: '#E2E8F0' }} />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1E3A8A' }}>
                    Mô tả công việc
                  </Typography>
                  {selectedJob?.description ? (
                    <RichTextViewer sx={{ mt: 1, color: '#475569' }} content={selectedJob.description} />
                  ) : (
                    <Typography variant="body2" sx={{ mt: 1, color: '#64748B', lineHeight: 1.8 }}>
                      Thông tin mô tả chưa được cập nhật.
                    </Typography>
                  )}
                  {selectedJob?.requirements && (
                    <>
                      <Typography variant="subtitle2" sx={{ mt: 2.5, fontWeight: 700, color: '#1E3A8A' }}>
                        Yêu cầu
                      </Typography>
                      <RichTextViewer sx={{ mt: 0.75, color: '#475569' }} content={selectedJob.requirements} />
                    </>
                  )}
                  {selectedJob?.benefits && (
                    <>
                      <Typography variant="subtitle2" sx={{ mt: 2.25, fontWeight: 700, color: '#1E3A8A' }}>
                        Quyền lợi
                      </Typography>
                      <RichTextViewer sx={{ mt: 0.75, color: '#475569' }} content={selectedJob.benefits} />
                    </>
                  )}
                </Card>
              </Grid>

              <Grid size={{ xs: 12, md: 7 }}>
                <Box
                  component="form"
                  id="application-form"
                  onSubmit={handleSubmitApplication}
                  sx={{ p: { xs: 2, sm: 2.5 }, border: '1px solid #E2E8F0', borderRadius: 3, bgcolor: '#FFFFFF', boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)' }}
                >
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1E3A8A' }}>
                    Thông tin ứng viên
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.5, mb: 2, color: '#64748B' }}>
                    Điền thông tin và đính kèm CV để gửi hồ sơ.
                  </Typography>

                  {applicationError && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{applicationError}</Alert>}

                  <Grid container spacing={1.5}>
                    <Grid size={{ xs: 12 }}>
                      <TextField
                        label="Họ và tên"
                        value={fullName}
                        onChange={(event) => setFullName(event.target.value)}
                        required
                        fullWidth
                        size="small"
                        autoComplete="name"
                        slotProps={{ htmlInput: { maxLength: 150 } }}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        label="Email"
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        disabled={isCandidateAccount(authUser?.role)}
                        required
                        fullWidth
                        size="small"
                        autoComplete="email"
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        label="Số điện thoại"
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        fullWidth
                        size="small"
                        autoComplete="tel"
                        slotProps={{ htmlInput: { maxLength: 30 } }}
                      />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <TextField
                        label="Thư giới thiệu (không bắt buộc)"
                        value={coverLetter}
                        onChange={(event) => setCoverLetter(event.target.value)}
                        fullWidth
                        multiline
                        minRows={4}
                        size="small"
                        slotProps={{ htmlInput: { maxLength: 10000 } }}
                      />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <Button
                        component="label"
                        variant="outlined"
                        fullWidth
                        startIcon={<UploadCloud size={16} />}
                        sx={{
                          justifyContent: 'flex-start',
                          minHeight: 54,
                          borderStyle: 'dashed',
                          borderColor: resume ? '#93C5FD' : '#BFDBFE',
                          color: '#475569',
                          bgcolor: resume ? '#DBEAFE' : '#FFFFFF',
                          textTransform: 'none',
                        }}
                      >
                        <Box sx={{ textAlign: 'left', overflow: 'hidden' }}>
                          <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E3A8A', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {resume?.name || 'Chọn CV (PDF, DOC, DOCX) *'}
                          </Typography>
                          <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                            Tối đa 10 MB
                          </Typography>
                        </Box>
                        <input
                          hidden
                          type="file"
                          accept={RESUME_FILE_TYPES}
                          onChange={(event) => handleResumeChange(event.target.files?.[0])}
                        />
                      </Button>
                      {resume && (
                        <Button size="small" onClick={() => setResume(null)} sx={{ mt: 0.5, color: '#64748B' }}>
                          Xóa file đã chọn
                        </Button>
                      )}
                    </Grid>
                  </Grid>
                </Box>
              </Grid>
            </Grid>
          )}
        </DialogContent>

        <DialogActions sx={{ px: { xs: 2.5, sm: 3.5 }, py: 2, borderTop: '1px solid #E2E8F0', bgcolor: '#FFFFFF' }}>
          {submittedApplication ? (
            <Button onClick={closeApplication} variant="contained" sx={{ bgcolor: '#2563EB', borderRadius: 2, '&:hover': { bgcolor: '#1D4ED8' } }}>
              Hoàn tất
            </Button>
          ) : (
            <>
              <Button onClick={closeApplication} disabled={submitting} sx={{ color: '#57534E' }}>
                Để sau
              </Button>
              <Button
                type="submit"
                form="application-form"
                variant="contained"
                disabled={submitting}
                startIcon={submitting ? <CircularProgress size={15} color="inherit" /> : <ArrowRight size={15} />}
                sx={{ px: 2.25, bgcolor: '#2563EB', borderRadius: 2, '&:hover': { bgcolor: '#1D4ED8' } }}
              >
                {submitting ? 'Đang gửi hồ sơ...' : 'Gửi hồ sơ ứng tuyển'}
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toastOpen}
        autoHideDuration={4500}
        onClose={() => setToastOpen(false)}
        message="Hồ sơ ứng tuyển đã được gửi thành công."
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
      </Box>
    </CandidateSiteLayout>
  );
}

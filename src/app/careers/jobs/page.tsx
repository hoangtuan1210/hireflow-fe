'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import dynamic from 'next/dynamic';
import NextLink from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Alert,
  Avatar,
  Box,
  Button,
  ButtonBase,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormGroup,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Skeleton,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  ArrowDownWideNarrow,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BriefcaseBusiness,
  Building2,
  Clock3,
  MapPin,
  Search,
  SlidersHorizontal,
  Wallet,
} from 'lucide-react';
import CandidateSiteLayout from '@/components/candidate/CandidateSiteLayout';
import { JobApiResponse, jobService } from '@/services/jobService';
import { useAuthUser } from '@/hooks/useAuthUser';
import { isCandidateAccount } from '@/services/authService';
import { candidatePortalService } from '@/services/candidatePortalService';
import { matchesLocationSearch } from '@/utils/locationSearch';
import {
  clearCandidateJobSearch,
  saveCandidateJobSearch,
  useCandidateJobSearch,
} from '@/utils/candidateJobSearch';
import type { CandidateJobSearch } from '@/utils/candidateJobSearch';

const RichTextViewer = dynamic(() => import('@/components/common/RichTextViewer'), {
  ssr: false,
});

const EMPLOYMENT_TYPES = [
  { value: 'FULL_TIME', label: 'Toàn thời gian' },
  { value: 'PART_TIME', label: 'Bán thời gian' },
  { value: 'CONTRACT', label: 'Hợp đồng' },
  { value: 'INTERNSHIP', label: 'Thực tập' },
] as const;

const SALARY_OPTIONS = [
  { value: 0, label: 'Không yêu cầu' },
  { value: 10, label: 'Từ 10 triệu' },
  { value: 20, label: 'Từ 20 triệu' },
  { value: 30, label: 'Từ 30 triệu' },
  { value: 50, label: 'Từ 50 triệu' },
];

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

interface FilterPanelProps {
  employmentTypes: string[];
  onEmploymentTypesChange: (value: string) => void;
  experience: string;
  onExperienceChange: (value: string) => void;
  minimumSalary: number;
  onMinimumSalaryChange: (value: number) => void;
  experiences: string[];
  onClear: () => void;
}

function FilterPanel({
  employmentTypes,
  onEmploymentTypesChange,
  experience,
  onExperienceChange,
  minimumSalary,
  onMinimumSalaryChange,
  experiences,
  onClear,
}: FilterPanelProps) {
  return (
    <Stack spacing={2.5}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography sx={{ fontWeight: 750, color: '#172554' }}>Bộ lọc nâng cao</Typography>
        <Button size="small" onClick={onClear} sx={{ color: '#1D4ED8', textTransform: 'none' }}>
          Xóa lọc
        </Button>
      </Box>

      <Box>
        <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 700, color: '#1E3A8A' }}>
          Hình thức làm việc
        </Typography>
        <FormGroup>
          {EMPLOYMENT_TYPES.map((type) => (
            <FormControlLabel
              key={type.value}
              control={
                <Checkbox
                  size="small"
                  checked={employmentTypes.includes(type.value)}
                  onChange={() => onEmploymentTypesChange(type.value)}
                  sx={{ color: '#BFDBFE', '&.Mui-checked': { color: '#2563EB' } }}
                />
              }
              label={<Typography variant="body2" sx={{ color: '#475569' }}>{type.label}</Typography>}
            />
          ))}
        </FormGroup>
      </Box>

      <FormControl size="small" fullWidth>
        <InputLabel id="experience-filter-label">Kinh nghiệm</InputLabel>
        <Select
          labelId="experience-filter-label"
          value={experience}
          label="Kinh nghiệm"
          onChange={(event) => onExperienceChange(event.target.value)}
        >
          <MenuItem value="">Tất cả kinh nghiệm</MenuItem>
          {experiences.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
        </Select>
      </FormControl>

      <FormControl size="small" fullWidth>
        <InputLabel id="salary-filter-label">Mức lương tối thiểu</InputLabel>
        <Select
          labelId="salary-filter-label"
          value={minimumSalary}
          label="Mức lương tối thiểu"
          onChange={(event) => onMinimumSalaryChange(Number(event.target.value))}
        >
          {SALARY_OPTIONS.map((item) => (
            <MenuItem key={item.value} value={item.value}>{item.label}</MenuItem>
          ))}
        </Select>
      </FormControl>
    </Stack>
  );
}

function CareerJobsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryKeyword = searchParams.get('keyword') ?? '';
  const queryLocation = searchParams.get('location') ?? '';
  const hasQueryParams = searchParams.size > 0;
  const routeSearchKey = searchParams.toString();
  const storedSearch = useCandidateJobSearch();
  const authUser = useAuthUser();
  const [jobs, setJobs] = useState<JobApiResponse[]>([]);
  const [savedJobIds, setSavedJobIds] = useState<Set<string>>(new Set());
  const [searchOverride, setSearchOverride] = useState<{
    routeKey: string;
    values: CandidateJobSearch;
  } | null>(null);
  const routeSearch = hasQueryParams
    ? { keyword: queryKeyword, location: queryLocation }
    : null;
  const activeSearch = searchOverride?.routeKey === routeSearchKey
    ? searchOverride.values
    : routeSearch ?? storedSearch;
  const keyword = activeSearch.keyword;
  const location = activeSearch.location;
  const updateSearch = (nextKeyword: string, nextLocation: string) => {
    const values = { keyword: nextKeyword, location: nextLocation };
    setSearchOverride({ routeKey: routeSearchKey, values });
    saveCandidateJobSearch(nextKeyword, nextLocation);
  };
  const setKeyword = (nextKeyword: string) => updateSearch(nextKeyword, location);
  const setLocation = (nextLocation: string) => updateSearch(keyword, nextLocation);
  const [employmentTypes, setEmploymentTypes] = useState<string[]>(() => searchParams.getAll('employmentType').filter(
    (value) => EMPLOYMENT_TYPES.some((item) => item.value === value)
  ));
  const [experience, setExperience] = useState('');
  const [minimumSalary, setMinimumSalary] = useState(0);
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const previousSelectedJobId = useRef<string | null>(null);
  const detailPanelRef = useRef<HTMLDivElement>(null);
  const detailCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (hasQueryParams) saveCandidateJobSearch(queryKeyword, queryLocation);
  }, [hasQueryParams, queryKeyword, queryLocation]);

  useEffect(() => {
    let active = true;
    jobService.getJobs()
      .then((response) => {
        if (!active) return;
        const list: JobApiResponse[] = Array.isArray(response.data) ? response.data : [];
        setJobs(list.filter((job) => job.status === 'PUBLISHED'));
      })
      .catch((cause: unknown) => {
        if (!active) return;
        console.error('Lỗi khi tải tin tuyển dụng:', cause);
        setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadAttempt]);

  useEffect(() => {
    if (!isCandidateAccount(authUser?.role)) return;
    let active = true;
    candidatePortalService.getSavedJobs()
      .then((savedJobs) => {
        if (active) setSavedJobIds(new Set(savedJobs.map((job) => job.id)));
      })
      .catch((cause: unknown) => {
        console.error('Không thể tải danh sách việc làm đã lưu:', cause);
      });
    return () => {
      active = false;
    };
  }, [authUser?.role]);

  const experiences = useMemo(
    () => Array.from(new Set(jobs.map((job) => job.experienceLevel).filter(Boolean))).sort(),
    [jobs]
  );

  const filteredJobs = useMemo(() => {
    const query = keyword.trim().toLocaleLowerCase('vi');
    const locationQuery = location.trim();
    const filtered = jobs.filter((job) => {
      const matchesKeyword = !query || [
        job.title,
        job.organizationName,
        job.location,
        job.experienceLevel,
        ...(job.skills ?? []),
      ].some((value) => value?.toLocaleLowerCase('vi').includes(query));
      const matchesLocation = matchesLocationSearch(job.location, locationQuery);
      const matchesEmployment = employmentTypes.length === 0
        || employmentTypes.includes(job.employmentType);
      const matchesExperience = !experience || job.experienceLevel === experience;
      const salaryValue = job.salaryMax ?? job.salaryMin ?? 0;
      const matchesSalary = minimumSalary === 0 || salaryValue >= minimumSalary * 1_000_000;

      return matchesKeyword && matchesLocation && matchesEmployment && matchesExperience && matchesSalary;
    });

    return filtered.sort((first, second) => {
      if (sortBy === 'salaryDesc') return (second.salaryMax ?? second.salaryMin ?? 0) - (first.salaryMax ?? first.salaryMin ?? 0);
      if (sortBy === 'salaryAsc') return (first.salaryMin ?? first.salaryMax ?? Number.MAX_SAFE_INTEGER)
        - (second.salaryMin ?? second.salaryMax ?? Number.MAX_SAFE_INTEGER);
      return new Date(second.publishedAt ?? second.createdAt).getTime()
        - new Date(first.publishedAt ?? first.createdAt).getTime();
    });
  }, [employmentTypes, experience, jobs, keyword, location, minimumSalary, sortBy]);

  const selectedJobId = filteredJobs.some((job) => job.id === activeJobId)
    ? activeJobId
    : filteredJobs[0]?.id ?? null;
  const selectedJob = filteredJobs.find((job) => job.id === selectedJobId) ?? null;

  useEffect(() => {
    const previousJobId = previousSelectedJobId.current;
    previousSelectedJobId.current = selectedJobId;
    if (!previousJobId || !selectedJobId || previousJobId === selectedJobId) return;

    const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth';
    detailCardRef.current?.scrollTo({ top: 0, behavior });
    if (window.matchMedia('(max-width: 899px)').matches) {
      detailPanelRef.current?.scrollIntoView({ behavior, block: 'start' });
    }
  }, [selectedJobId]);

  const hasFilters = Boolean(keyword || location || employmentTypes.length || experience || minimumSalary);
  const updateSearchParams = (
    nextKeyword = keyword,
    nextLocation = location,
    nextEmploymentTypes = employmentTypes,
  ) => {
    saveCandidateJobSearch(nextKeyword.trim(), nextLocation.trim());
    const params = new URLSearchParams();
    if (nextKeyword.trim()) params.set('keyword', nextKeyword.trim());
    if (nextLocation.trim()) params.set('location', nextLocation.trim());
    nextEmploymentTypes.forEach((value) => params.append('employmentType', value));
    window.history.replaceState(null, '', `/careers/jobs${params.size ? `?${params}` : ''}`);
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateSearchParams();
  };

  const toggleEmploymentType = (value: string) => {
    setEmploymentTypes((current) => current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value]);
  };

  const clearFilters = () => {
    updateSearch('', '');
    clearCandidateJobSearch();
    setEmploymentTypes([]);
    setExperience('');
    setMinimumSalary(0);
    window.history.replaceState(null, '', '/careers/jobs');
  };

  const removeEmploymentFilter = (value: string) => {
    const nextEmploymentTypes = employmentTypes.filter((item) => item !== value);
    setEmploymentTypes(nextEmploymentTypes);
    updateSearchParams(keyword, location, nextEmploymentTypes);
  };

  const toggleSavedJob = async (jobId: string) => {
    if (!isCandidateAccount(authUser?.role)) {
      if (authUser) {
        setToast('Hãy sử dụng tài khoản ứng viên để lưu việc làm.');
        return;
      }
      router.push('/candidate/login');
      return;
    }

    const alreadySaved = savedJobIds.has(jobId);
    setSavedJobIds((current) => {
      const next = new Set(current);
      if (alreadySaved) next.delete(jobId);
      else next.add(jobId);
      return next;
    });
    try {
      if (alreadySaved) {
        await candidatePortalService.removeSavedJob(jobId);
        setToast('Đã bỏ lưu việc làm.');
      } else {
        await candidatePortalService.saveJob(jobId);
        setToast('Đã lưu việc làm vào tài khoản.');
      }
    } catch (cause: unknown) {
      setSavedJobIds((current) => {
        const next = new Set(current);
        if (alreadySaved) next.add(jobId);
        else next.delete(jobId);
        return next;
      });
      setToast('Không thể cập nhật việc làm đã lưu. Vui lòng thử lại.');
      console.error('Không thể cập nhật việc làm đã lưu:', cause);
    }
  };

  const filterPanelProps: FilterPanelProps = {
    employmentTypes,
    onEmploymentTypesChange: toggleEmploymentType,
    experience,
    onExperienceChange: setExperience,
    minimumSalary,
    onMinimumSalaryChange: setMinimumSalary,
    experiences,
    onClear: clearFilters,
  };

  return (
    <Box
      sx={{
        bgcolor: '#F8FAFC',
        color: '#1E293B',
        '& .MuiButton-root, & .MuiButtonBase-root, & .MuiChip-root, & .MuiPaper-root, & .MuiCard-root, & .MuiOutlinedInput-root, & .MuiAvatar-root': {
          borderRadius: 0,
        },
      }}
    >

      <Box sx={{ py: { xs: 3, md: 4 }, bgcolor: '#DBEAFE', borderBottom: '1px solid #DBEAFE' }}>
        <Container maxWidth="lg">
          <Typography variant="body2" sx={{ mb: 1.5, color: '#64748B' }}>
            <NextLink href="/" style={{ color: 'inherit', textDecoration: 'none' }}>Trang chủ</NextLink>
            {' / '}Tìm việc làm
          </Typography>
          <Box component="form" onSubmit={handleSearch} sx={{ p: 1, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1, bgcolor: '#FFFFFF', border: '1px solid #DBEAFE', boxShadow: '0 8px 26px rgba(37,99,235,0.07)' }}>
            <TextField
              value={keyword}
              onChange={(event) => {
                setKeyword(event.target.value);
              }}
              placeholder="Tên công việc hoặc từ khóa"
              size="small"
              fullWidth
              sx={{ flex: 1.4, '& fieldset': { borderColor: 'transparent' } }}
              slotProps={{ input: { startAdornment: <InputAdornment position="start"><Search size={17} color="#64748B" /></InputAdornment> } }}
            />
            <Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', sm: 'block' }, my: 0.75, borderColor: '#E2E8F0' }} />
            <TextField
              value={location}
              onChange={(event) => {
                setLocation(event.target.value);
              }}
              placeholder="Địa điểm"
              size="small"
              fullWidth
              sx={{ flex: 0.8, '& fieldset': { borderColor: 'transparent' } }}
              slotProps={{ input: { startAdornment: <InputAdornment position="start"><MapPin size={16} color="#64748B" /></InputAdornment> } }}
            />
            <Button type="submit" variant="contained" endIcon={<Search size={16} />} sx={{ minWidth: { sm: 145 }, bgcolor: '#2563EB', fontWeight: 700, '&:hover': { bgcolor: '#1D4ED8' } }}>
              Tìm việc
            </Button>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
        <Box sx={{ display: 'flex', alignItems: { sm: 'flex-end' }, justifyContent: 'space-between', gap: 2, mb: 2.5 }}>
          <Box>
            <Typography component="h1" sx={{ fontSize: { xs: '1.55rem', sm: '2rem' }, fontWeight: 800, letterSpacing: '-0.045em', color: '#172554' }}>
              {keyword ? `Việc làm ${keyword}` : 'Việc làm đang tuyển'}
              {location ? ` tại ${location}` : ''}
            </Typography>
            <Typography sx={{ mt: 0.75, color: '#64748B' }}>
              {loading ? 'Đang tìm cơ hội phù hợp...' : `${filteredJobs.length} việc làm phù hợp với bạn`}
            </Typography>
          </Box>
          <Chip icon={<BriefcaseBusiness size={15} />} label={`${jobs.length} việc làm`} sx={{ display: { xs: 'none', sm: 'flex' }, bgcolor: '#FFFFFF', color: '#1E40AF', border: '1px solid #DBEAFE', fontWeight: 700 }} />
        </Box>

        {hasFilters && (
          <Stack direction="row" useFlexGap spacing={0.75} sx={{ mb: 2.5, flexWrap: 'wrap', alignItems: 'center' }}>
            <Typography variant="caption" sx={{ mr: 0.25, color: '#64748B', fontWeight: 600 }}>
              Đang áp dụng:
            </Typography>
            {keyword.trim() && (
              <Chip
                size="small"
                label={`Từ khóa: ${keyword.trim()}`}
                onDelete={() => {
                  setKeyword('');
                  updateSearchParams('', location);
                }}
                sx={{ bgcolor: '#EFF6FF', color: '#1E40AF' }}
              />
            )}
            {location.trim() && (
              <Chip
                size="small"
                label={`Địa điểm: ${location.trim()}`}
                onDelete={() => {
                  setLocation('');
                  updateSearchParams(keyword, '');
                }}
                sx={{ bgcolor: '#EFF6FF', color: '#1E40AF' }}
              />
            )}
            {employmentTypes.map((value) => (
              <Chip
                key={value}
                size="small"
                label={EMPLOYMENT_TYPES.find((type) => type.value === value)?.label ?? value}
                onDelete={() => removeEmploymentFilter(value)}
                sx={{ bgcolor: '#EFF6FF', color: '#1E40AF' }}
              />
            ))}
            {experience && (
              <Chip
                size="small"
                label={`Kinh nghiệm: ${experience}`}
                onDelete={() => setExperience('')}
                sx={{ bgcolor: '#EFF6FF', color: '#1E40AF' }}
              />
            )}
            {minimumSalary > 0 && (
              <Chip
                size="small"
                label={`Lương từ ${minimumSalary} triệu`}
                onDelete={() => setMinimumSalary(0)}
                sx={{ bgcolor: '#EFF6FF', color: '#1E40AF' }}
              />
            )}
            <Button size="small" onClick={clearFilters} sx={{ color: '#1D4ED8', fontWeight: 650 }}>
              Xóa tất cả
            </Button>
          </Stack>
        )}

        <Box sx={{ display: { xs: 'flex', lg: 'none' }, justifyContent: 'flex-end', mb: 1.5 }}>
          <Button
            startIcon={<SlidersHorizontal size={16} />}
            onClick={() => setFiltersOpen(true)}
            sx={{ border: '1px solid #BFDBFE', color: '#1D4ED8', textTransform: 'none' }}
          >
            Bộ lọc nâng cao
          </Button>
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              md: 'minmax(310px, 0.9fr) minmax(0, 1.35fr)',
              lg: 'minmax(220px, 0.62fr) minmax(280px, 0.9fr) minmax(0, 1.35fr)',
            },
            alignItems: 'start',
            border: '1px solid #CBD5E1',
            bgcolor: '#FFFFFF',
          }}
        >
          <Box
            sx={{
              display: { xs: 'none', lg: 'block' },
              position: 'sticky',
              top: 96,
              maxHeight: 'calc(100vh - 112px)',
              overflowY: 'auto',
              p: 2,
              borderRight: '1px solid #E2E8F0',
            }}
          >
            <FilterPanel {...filterPanelProps} />
          </Box>

          <Box sx={{ minWidth: 0, maxHeight: { xs: 'none', md: 'calc(100vh - 180px)' }, overflowY: { xs: 'visible', md: 'auto' } }}>
            <Box
              sx={{
                position: { md: 'sticky' },
                top: 0,
                zIndex: 1,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 1,
                p: 2,
                bgcolor: '#FFFFFF',
                borderBottom: '1px solid #E2E8F0',
              }}
            >
              <Box>
                <Typography sx={{ fontWeight: 750, color: '#172554' }}>Danh sách việc làm</Typography>
                <Typography variant="caption" sx={{ color: '#64748B' }}>
                  {loading ? 'Đang tải...' : `${filteredJobs.length} kết quả`}
                </Typography>
              </Box>
              <FormControl size="small" sx={{ minWidth: 145, bgcolor: '#FFFFFF' }}>
                <InputLabel id="sort-jobs-label">Sắp xếp</InputLabel>
                <Select
                  labelId="sort-jobs-label"
                  value={sortBy}
                  label="Sắp xếp"
                  onChange={(event) => setSortBy(event.target.value)}
                  startAdornment={<InputAdornment position="start"><ArrowDownWideNarrow size={15} /></InputAdornment>}
                >
                  <MenuItem value="newest">Mới nhất</MenuItem>
                  <MenuItem value="salaryDesc">Lương cao nhất</MenuItem>
                  <MenuItem value="salaryAsc">Lương thấp nhất</MenuItem>
                </Select>
              </FormControl>
            </Box>

            {error && (
              <Alert
                severity="error"
                action={<Button color="inherit" size="small" onClick={() => { setError(false); setLoading(true); setLoadAttempt((attempt) => attempt + 1); }}>Thử lại</Button>}
                sx={{ m: 2 }}
              >
                Chưa thể tải danh sách việc làm. Vui lòng thử lại.
              </Alert>
            )}

            {loading ? (
              <Stack>
                {[1, 2, 3].map((item) => (
                  <Box key={item} sx={{ p: 2.5, borderBottom: '1px solid #E2E8F0' }}>
                    <Skeleton width="72%" height={28} />
                    <Skeleton width="48%" height={22} />
                    <Skeleton width="60%" height={22} sx={{ mt: 1 }} />
                  </Box>
                ))}
              </Stack>
            ) : filteredJobs.length > 0 ? (
              filteredJobs.map((job) => {
                const isSelected = selectedJob?.id === job.id;
                return (
                  <Box
                    component="article"
                    key={job.id}
                    sx={{
                      mx: 1.5,
                      mb: 1,
                      border: isSelected ? '1px solid #93C5FD' : '1px solid #E2E8F0',
                      borderRadius: 2.5,
                      bgcolor: isSelected ? '#F0F7FF' : '#FFFFFF',
                      boxShadow: isSelected ? '0 4px 14px rgba(37, 99, 235, 0.08)' : 'none',
                      transition: 'background-color 160ms ease, border-color 160ms ease, box-shadow 160ms ease',
                      '&:hover': {
                        bgcolor: isSelected ? '#F0F7FF' : '#F8FAFC',
                        borderColor: isSelected ? '#93C5FD' : '#CBD5E1',
                      },
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5, p: 1 }}>
                      <ButtonBase
                        onClick={() => setActiveJobId(job.id)}
                        aria-pressed={isSelected}
                        sx={{ flex: 1, minWidth: 0, display: 'block', p: 1, textAlign: 'left' }}
                      >
                        <Typography sx={{ fontWeight: 750, color: '#172554', lineHeight: 1.4 }}>
                          {job.title}
                        </Typography>
                        <Box sx={{ mt: 0.65, display: 'flex', alignItems: 'center', gap: 0.75, color: '#64748B' }}>
                          <Building2 size={14} />
                          <Typography variant="body2" noWrap>{job.organizationName || 'Nhà tuyển dụng'}</Typography>
                        </Box>
                        <Stack direction="row" useFlexGap spacing={0.75} sx={{ mt: 1, flexWrap: 'wrap' }}>
                          {job.location && <Chip icon={<MapPin size={13} />} label={job.location} size="small" sx={{ bgcolor: '#EFF6FF', color: '#475569' }} />}
                          <Chip icon={<BriefcaseBusiness size={13} />} label={EMPLOYMENT_TYPES.find((item) => item.value === job.employmentType)?.label ?? job.employmentType} size="small" sx={{ bgcolor: '#EFF6FF', color: '#475569' }} />
                          {job.experienceLevel && <Chip icon={<Clock3 size={13} />} label={job.experienceLevel} size="small" sx={{ bgcolor: '#EFF6FF', color: '#475569' }} />}
                        </Stack>
                        <Box sx={{ mt: 1.1, display: 'flex', alignItems: 'center', gap: 0.75, color: '#1D4ED8' }}>
                          <Wallet size={15} />
                          <Typography variant="body2" sx={{ fontWeight: 750 }}>{formatSalary(job)}</Typography>
                        </Box>
                      </ButtonBase>
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <Avatar variant="square" sx={{ width: 36, height: 36, bgcolor: '#DBEAFE', color: '#1E40AF', fontWeight: 750 }}>
                          {job.organizationName?.slice(0, 1).toUpperCase() ?? 'H'}
                        </Avatar>
                        <IconButton
                          aria-label={savedJobIds.has(job.id) ? `Bỏ lưu ${job.title}` : `Lưu ${job.title}`}
                          onClick={() => void toggleSavedJob(job.id)}
                          sx={{ mt: 0.25, color: savedJobIds.has(job.id) ? '#2563EB' : '#94A3B8' }}
                        >
                          {savedJobIds.has(job.id) ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
                        </IconButton>
                      </Box>
                    </Box>
                  </Box>
                );
              })
            ) : (
              <Box sx={{ py: 7, px: 2, textAlign: 'center' }}>
                <Search size={28} color="#64748B" />
                <Typography sx={{ mt: 1.5, fontWeight: 700, color: '#1E3A8A' }}>Chưa tìm thấy việc làm phù hợp</Typography>
                <Typography variant="body2" sx={{ mt: 0.5, color: '#64748B' }}>Thử thay đổi từ khóa hoặc nới lỏng bộ lọc.</Typography>
                {hasFilters && <Button onClick={clearFilters} sx={{ mt: 1, color: '#1D4ED8', textTransform: 'none' }}>Xóa tất cả bộ lọc</Button>}
              </Box>
            )}
          </Box>

          <Box
            ref={detailPanelRef}
            sx={{
              minWidth: 0,
              borderLeft: { xs: 'none', md: '1px solid #CBD5E1' },
              borderTop: { xs: '1px solid #CBD5E1', md: 'none' },
              bgcolor: '#FFFFFF',
              scrollMarginTop: 16,
            }}
          >
            {loading && !selectedJob ? (
              <Box sx={{ p: { xs: 2.5, sm: 3.5 } }}>
                <Skeleton width="65%" height={36} />
                <Skeleton width="40%" height={24} />
                <Skeleton height={30} sx={{ mt: 2 }} />
                <Skeleton height={120} sx={{ mt: 2 }} />
              </Box>
            ) : selectedJob ? (
              <Card
                ref={detailCardRef}
                elevation={0}
                sx={{
                  position: { md: 'sticky' },
                  top: { md: 68 },
                  maxHeight: { md: 'calc(100vh - 180px)' },
                  overflowY: { md: 'auto' },
                }}
              >
                <CardContent sx={{ p: { xs: 2.5, sm: 3.5 }, '&:last-child': { pb: { xs: 2.5, sm: 3.5 } } }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2 }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography component="h2" sx={{ fontSize: { xs: '1.35rem', sm: '1.7rem' }, fontWeight: 800, lineHeight: 1.25, color: '#172554' }}>
                        {selectedJob.title}
                      </Typography>
                      <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 0.75, color: '#475569' }}>
                        <Building2 size={17} />
                        <Typography>{selectedJob.organizationName || 'Nhà tuyển dụng'}</Typography>
                      </Box>
                    </Box>
                    <IconButton
                      aria-label={savedJobIds.has(selectedJob.id) ? `Bỏ lưu ${selectedJob.title}` : `Lưu ${selectedJob.title}`}
                      onClick={() => void toggleSavedJob(selectedJob.id)}
                      sx={{ color: savedJobIds.has(selectedJob.id) ? '#2563EB' : '#64748B' }}
                    >
                      {savedJobIds.has(selectedJob.id) ? <BookmarkCheck size={20} /> : <Bookmark size={20} />}
                    </IconButton>
                  </Box>

                  <Stack direction="row" useFlexGap spacing={0.75} sx={{ mt: 2, flexWrap: 'wrap' }}>
                    {selectedJob.location && <Chip icon={<MapPin size={14} />} label={selectedJob.location} sx={{ bgcolor: '#EFF6FF', color: '#334155' }} />}
                    <Chip icon={<BriefcaseBusiness size={14} />} label={EMPLOYMENT_TYPES.find((item) => item.value === selectedJob.employmentType)?.label ?? selectedJob.employmentType} sx={{ bgcolor: '#EFF6FF', color: '#334155' }} />
                    {selectedJob.experienceLevel && <Chip icon={<Clock3 size={14} />} label={selectedJob.experienceLevel} sx={{ bgcolor: '#EFF6FF', color: '#334155' }} />}
                  </Stack>

                  <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: '#1D4ED8' }}>
                      <Wallet size={18} />
                      <Typography sx={{ fontWeight: 800 }}>{formatSalary(selectedJob)}</Typography>
                    </Box>
                    <Typography variant="caption" sx={{ color: '#64748B' }}>
                      Đăng ngày {formatDate(selectedJob.publishedAt ?? selectedJob.createdAt) ?? 'đang cập nhật'}
                    </Typography>
                  </Box>

                  <Button
                    component={NextLink}
                    href={`/?apply=${encodeURIComponent(selectedJob.id)}`}
                    variant="contained"
                    endIcon={<ArrowRight size={16} />}
                    fullWidth
                    sx={{ mt: 2.5, py: 1.25, bgcolor: '#2563EB', fontWeight: 750, textTransform: 'none', '&:hover': { bgcolor: '#1D4ED8' } }}
                  >
                    Ứng tuyển ngay
                  </Button>

                  <Divider sx={{ my: 2.5, borderColor: '#E2E8F0' }} />
                  <Typography sx={{ fontWeight: 750, color: '#172554' }}>Mô tả công việc</Typography>
                  {selectedJob.description ? (
                    <RichTextViewer sx={{ mt: 1, color: '#475569' }} content={selectedJob.description} />
                  ) : (
                    <Typography sx={{ mt: 1, color: '#475569', lineHeight: 1.8 }}>
                      Thông tin mô tả chưa được cập nhật.
                    </Typography>
                  )}

                  {selectedJob.requirements && (
                    <Box sx={{ mt: 2.5 }}>
                      <Typography sx={{ fontWeight: 750, color: '#172554' }}>Yêu cầu</Typography>
                      <RichTextViewer sx={{ mt: 1, color: '#475569' }} content={selectedJob.requirements} />
                    </Box>
                  )}

                  {selectedJob.benefits && (
                    <Box sx={{ mt: 2.5 }}>
                      <Typography sx={{ fontWeight: 750, color: '#172554' }}>Quyền lợi</Typography>
                      <RichTextViewer sx={{ mt: 1, color: '#475569' }} content={selectedJob.benefits} />
                    </Box>
                  )}

                  {selectedJob.skills?.length ? (
                    <Box sx={{ mt: 2.5 }}>
                      <Typography sx={{ fontWeight: 750, color: '#172554' }}>Kỹ năng</Typography>
                      <Stack direction="row" useFlexGap spacing={0.75} sx={{ mt: 1, flexWrap: 'wrap' }}>
                        {selectedJob.skills.map((skill) => (
                          <Chip key={skill} label={skill} size="small" variant="outlined" sx={{ borderColor: '#CBD5E1', color: '#475569' }} />
                        ))}
                      </Stack>
                    </Box>
                  ) : null}

                  {selectedJob.deadline && (
                    <Typography variant="body2" sx={{ mt: 2.5, color: '#64748B' }}>
                      Hạn ứng tuyển: {formatDate(selectedJob.deadline) ?? 'đang cập nhật'}
                    </Typography>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Box sx={{ minHeight: 320, display: 'grid', placeItems: 'center', p: 3, textAlign: 'center' }}>
                <Box>
                  <BriefcaseBusiness size={30} color="#64748B" />
                  <Typography sx={{ mt: 1.5, fontWeight: 700, color: '#1E3A8A' }}>Chọn một việc làm để xem chi tiết</Typography>
                  <Typography variant="body2" sx={{ mt: 0.5, color: '#64748B' }}>Thông tin tuyển dụng sẽ hiển thị tại đây.</Typography>
                </Box>
              </Box>
            )}
          </Box>
        </Box>
      </Container>

      <Dialog
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        fullWidth
        maxWidth="sm"
        slotProps={{ paper: { sx: { borderRadius: 0, p: 0.5 } } }}
      >
        <DialogTitle sx={{ pb: 1 }}>Lọc việc làm</DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          <FilterPanel {...filterPanelProps} />
        </DialogContent>
        <DialogActions sx={{ px: 2.5, pb: 2 }}>
          <Button onClick={() => setFiltersOpen(false)} sx={{ color: '#64748B', textTransform: 'none' }}>Đóng</Button>
          <Button variant="contained" onClick={() => setFiltersOpen(false)} sx={{ bgcolor: '#2563EB', textTransform: 'none', '&:hover': { bgcolor: '#1D4ED8' } }}>
            Xem {filteredJobs.length} việc làm
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar open={Boolean(toast)} autoHideDuration={3500} onClose={() => setToast(null)} message={toast} />
    </Box>
  );
}

export default function CareerJobsPage() {
  return (
    <CandidateSiteLayout>
      <Suspense fallback={
        <Box sx={{ minHeight: '60vh', display: 'grid', placeItems: 'center', bgcolor: '#F8FAFC' }}>
          <CircularProgress sx={{ color: '#2563EB' }} />
        </Box>
      }>
        <CareerJobsContent />
      </Suspense>
    </CandidateSiteLayout>
  );
}

'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import type { SelectChangeEvent } from '@mui/material/Select';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  IconButton,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Download,
  FilePlus2,
  Plus,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import CandidateCvPreview from '@/components/candidate/CandidateCvPreview';
import CandidateCvTemplateGallery, {
  CANDIDATE_CV_TEMPLATES,
} from '@/components/candidate/CandidateCvTemplateGallery';
import CandidateSiteLayout from '@/components/candidate/CandidateSiteLayout';
import {
  authService,
  clearAuthSession,
  isCandidateAccount,
  type AuthUser,
} from '@/services/authService';
import {
  candidateCvService,
  type CandidateCv,
  type CandidateCvContent,
  type CandidateCvEducation,
  type CandidateCvExperience,
  type CandidateCvSection,
  type CandidateCvTemplate,
} from '@/services/candidateCvService';
import styles from './page.module.css';

const EMPTY_CONTENT: CandidateCvContent = {
  fullName: '',
  headline: '',
  email: '',
  phone: '',
  location: '',
  summary: '',
  experiences: [],
  education: [],
  skills: [],
  sectionOrder: ['SUMMARY', 'EXPERIENCE', 'EDUCATION', 'SKILLS'],
};

const DEFAULT_SECTION_ORDER: CandidateCvSection[] = [
  'SUMMARY',
  'EXPERIENCE',
  'EDUCATION',
  'SKILLS',
];

const SECTION_LABELS: Record<CandidateCvSection, string> = {
  SUMMARY: 'Giới thiệu',
  EXPERIENCE: 'Kinh nghiệm làm việc',
  EDUCATION: 'Học vấn',
  SKILLS: 'Kỹ năng',
};

const normalizeSectionOrder = (
  sectionOrder?: CandidateCvSection[] | null,
): CandidateCvSection[] => {
  const knownSections = new Set(DEFAULT_SECTION_ORDER);
  const orderedSections = Array.from(new Set(
    (sectionOrder ?? []).filter((section) => knownSections.has(section))
  ));
  return [
    ...orderedSections,
    ...DEFAULT_SECTION_ORDER.filter((section) => !orderedSections.includes(section)),
  ];
};

const normalizeCvContent = (content: CandidateCvContent): CandidateCvContent => ({
  ...content,
  sectionOrder: normalizeSectionOrder(content.sectionOrder),
});

const createExperience = (): CandidateCvExperience => ({
  position: '',
  company: '',
  startDate: '',
  endDate: '',
  details: '',
});

const createEducation = (): CandidateCvEducation => ({
  school: '',
  degree: '',
  startDate: '',
  endDate: '',
  details: '',
});

const moveListItem = <Item,>(items: Item[], index: number, direction: -1 | 1): Item[] => {
  const targetIndex = index + direction;
  if (targetIndex < 0 || targetIndex >= items.length) return items;

  const nextItems = [...items];
  [nextItems[index], nextItems[targetIndex]] = [nextItems[targetIndex], nextItems[index]];
  return nextItems;
};

const apiErrorMessage = (error: unknown, fallback: string) => (
  axios.isAxiosError<{ message?: string }>(error)
    ? error.response?.data?.message ?? fallback
    : fallback
);

function CandidateCvBuilderPageContent() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState('');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [drafts, setDrafts] = useState<CandidateCv[]>([]);
  const [selectedCvId, setSelectedCvId] = useState('');
  const [builderStep, setBuilderStep] = useState<'template' | 'edit'>('template');
  const [title, setTitle] = useState('CV của tôi');
  const [template, setTemplate] = useState<CandidateCvTemplate>('MODERN');
  const [content, setContent] = useState<CandidateCvContent>(EMPTY_CONTENT);
  const [dirty, setDirty] = useState(false);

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

        const savedCvs = await candidateCvService.getAll();
        if (!active) return;
        setUser(account);
        setDrafts(savedCvs);
        const searchParams = new URLSearchParams(window.location.search);
        const requestedTemplate = CANDIDATE_CV_TEMPLATES.find(
          (option) => option.value === searchParams.get('template')
        );
        const startsNewCv = searchParams.get('new') === '1' || Boolean(requestedTemplate);

        if (requestedTemplate) setTemplate(requestedTemplate.value);
        if (startsNewCv) {
          setSelectedCvId('');
          setTitle('CV của tôi');
          setContent({ ...EMPTY_CONTENT, fullName: account.fullName, email: account.email });
          setBuilderStep(requestedTemplate ? 'edit' : 'template');
        } else if (savedCvs.length > 0) {
          setSelectedCvId(savedCvs[0].id);
          setTitle(savedCvs[0].title);
          setTemplate(savedCvs[0].template);
          setContent(normalizeCvContent(savedCvs[0].content));
          setBuilderStep('edit');
        } else {
          setContent({ ...EMPTY_CONTENT, fullName: account.fullName, email: account.email });
          setBuilderStep('template');
        }
      } catch (requestError: unknown) {
        if (!active) return;
        if (axios.isAxiosError(requestError) && requestError.response?.status === 401) {
          clearAuthSession();
          router.replace('/candidate/login');
          return;
        }
        setError(apiErrorMessage(requestError, 'Không thể tải dữ liệu CV. Vui lòng thử lại.'));
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [router]);

  const setDraft = (draft: CandidateCv | null) => {
    setSelectedCvId(draft?.id ?? '');
    setTitle(draft?.title ?? 'CV của tôi');
    setTemplate(draft?.template ?? 'MODERN');
    setContent(draft ? normalizeCvContent(draft.content) : {
      ...EMPTY_CONTENT,
      fullName: user?.fullName ?? '',
      email: user?.email ?? '',
    });
    setBuilderStep(draft ? 'edit' : 'template');
    setDirty(false);
    setError(null);
  };

  const confirmDiscard = () => !dirty
    || window.confirm('Bạn có thay đổi chưa lưu. Bạn muốn bỏ các thay đổi này?');

  const handleSelectDraft = (event: SelectChangeEvent<string>) => {
    if (!confirmDiscard()) return;
    const draftId = event.target.value;
    setDraft(drafts.find((draft) => draft.id === draftId) ?? null);
  };

  const updateContent = <Key extends keyof CandidateCvContent>(
    key: Key,
    value: CandidateCvContent[Key],
  ) => {
    setContent((current) => ({ ...current, [key]: value }));
    setDirty(true);
  };

  const moveSection = (section: CandidateCvSection, direction: -1 | 1) => {
    const sectionOrder = normalizeSectionOrder(content.sectionOrder);
    const currentIndex = sectionOrder.indexOf(section);
    const targetIndex = currentIndex + direction;
    if (targetIndex < 0 || targetIndex >= sectionOrder.length) return;

    const nextOrder = [...sectionOrder];
    [nextOrder[currentIndex], nextOrder[targetIndex]] = [nextOrder[targetIndex], nextOrder[currentIndex]];
    updateContent('sectionOrder', nextOrder);
  };

  const validateContent = () => {
    if (!content.fullName.trim() || !content.headline.trim() || !content.email.trim()) {
      setError('Vui lòng nhập họ tên, chức danh và email trước khi lưu hoặc đánh giá CV.');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(content.email.trim())) {
      setError('Email chưa đúng định dạng.');
      return false;
    }
    const incompleteExperience = content.experiences.some((item) => {
      const hasDetails = Boolean(item.position.trim() || item.company.trim() || item.startDate.trim() || item.endDate.trim() || item.details.trim());
      return hasDetails && (!item.position.trim() || !item.company.trim());
    });
    if (incompleteExperience) {
      setError('Mỗi kinh nghiệm đã nhập cần có chức danh và tên công ty.');
      return false;
    }
    const incompleteEducation = content.education.some((item) => {
      const hasDetails = Boolean(item.school.trim() || item.degree.trim() || item.startDate.trim() || item.endDate.trim() || item.details.trim());
      return hasDetails && (!item.school.trim() || !item.degree.trim());
    });
    if (incompleteEducation) {
      setError('Mỗi mục học vấn đã nhập cần có trường và bằng cấp/chuyên ngành.');
      return false;
    }
    return true;
  };

  const persistCurrentCv = async () => {
    const request = {
      title: title.trim() || 'CV của tôi',
      template,
      content: {
        ...content,
        experiences: content.experiences.filter((item) => item.position.trim() && item.company.trim()),
        education: content.education.filter((item) => item.school.trim() && item.degree.trim()),
        skills: content.skills.map((skill) => skill.trim()).filter(Boolean),
      },
    };
    const saved = selectedCvId
      ? await candidateCvService.update(selectedCvId, request)
      : await candidateCvService.create(request);
    setDrafts((current) => {
      const exists = current.some((draft) => draft.id === saved.id);
      return exists
        ? current.map((draft) => draft.id === saved.id ? saved : draft)
        : [saved, ...current];
    });
    setSelectedCvId(saved.id);
    setTitle(saved.title);
    setDirty(false);
    return saved.id;
  };

  const handleSave = async () => {
    if (!validateContent()) return;
    setSaving(true);
    setError(null);
    try {
      await persistCurrentCv();
      setToast('CV đã được lưu vào tài khoản của bạn.');
    } catch (requestError: unknown) {
      setError(apiErrorMessage(requestError, 'Không thể lưu CV. Vui lòng thử lại.'));
    } finally {
      setSaving(false);
    }
  };

  const handleOpenReview = async () => {
    if (!validateContent()) return;
    setSaving(true);
    setError(null);
    try {
      const cvId = await persistCurrentCv();
      router.push(`/candidate/cv-review?cvId=${encodeURIComponent(cvId)}`);
    } catch (requestError: unknown) {
      setError(apiErrorMessage(requestError, 'Không thể lưu CV trước khi đánh giá. Vui lòng thử lại.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedCvId || !window.confirm('Bạn có chắc muốn xóa CV này?')) return;
    setSaving(true);
    setError(null);
    try {
      await candidateCvService.delete(selectedCvId);
      setDrafts((current) => current.filter((draft) => draft.id !== selectedCvId));
      setDraft(null);
      setToast('Đã xóa CV.');
    } catch (requestError: unknown) {
      setError(apiErrorMessage(requestError, 'Không thể xóa CV. Vui lòng thử lại.'));
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = () => window.print();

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
      <Box className={styles.page} sx={{ bgcolor: '#F8FAFC', color: '#1E293B' }}>
        <Container maxWidth="xl" sx={{ py: { xs: 3, md: 4 } }}>
          <Box className={styles.controls}>
            <Button
              component={NextLink}
              href="/candidate/dashboard"
              startIcon={<ArrowLeft size={16} />}
              sx={{ mb: 1.5, color: '#475569', textTransform: 'none' }}
            >
              Tài khoản ứng viên
            </Button>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: { sm: 'center' }, gap: 2, flexWrap: 'wrap' }}>
              <Box>
                <Typography component="h1" sx={{ color: '#172554', fontSize: { xs: '1.7rem', sm: '2.1rem' }, fontWeight: 800, letterSpacing: '-0.045em' }}>
                  {builderStep === 'template' ? 'Chọn mẫu CV' : 'Chỉnh sửa CV'}
                </Typography>
                <Typography sx={{ mt: 0.6, color: '#64748B' }}>
                  {builderStep === 'template'
                    ? 'Chọn một bố cục phù hợp, sau đó điền lần lượt từng mục trong hồ sơ.'
                    : 'Cập nhật từng mục và xem trước CV thay đổi ngay bên cạnh.'}
                </Typography>
              </Box>
              <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
                <Button
                  variant="outlined"
                  startIcon={<FilePlus2 size={16} />}
                  disabled={saving}
                  onClick={() => {
                    if (confirmDiscard()) setDraft(null);
                  }}
                  sx={{ borderColor: '#BFDBFE', color: '#1D4ED8', textTransform: 'none' }}
                >
                  CV mới
                </Button>
                {drafts.length > 0 && (
                  <Select
                    size="small"
                    value={selectedCvId}
                    onChange={handleSelectDraft}
                    disabled={saving}
                    aria-label="Chọn CV đã lưu"
                    sx={{ minWidth: 190, bgcolor: '#FFFFFF' }}
                  >
                    <MenuItem value=""><em>CV mới</em></MenuItem>
                    {drafts.map((draft) => (
                      <MenuItem key={draft.id} value={draft.id}>{draft.title}</MenuItem>
                    ))}
                  </Select>
                )}
                {builderStep === 'edit' && (
                  <>
                    <Button
                      variant="outlined"
                      onClick={() => setBuilderStep('template')}
                      sx={{ borderColor: '#BFDBFE', color: '#1D4ED8', textTransform: 'none' }}
                    >
                      Đổi mẫu
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<Sparkles size={16} />}
                      disabled={saving}
                      onClick={() => void handleOpenReview()}
                      sx={{ borderColor: '#BFDBFE', color: '#1D4ED8', textTransform: 'none' }}
                    >
                      Đánh giá CV
                    </Button>
                    <Button
                      variant="contained"
                      startIcon={saving ? <CircularProgress size={15} color="inherit" /> : <Save size={16} />}
                      disabled={saving}
                      onClick={() => void handleSave()}
                      sx={{ bgcolor: '#2563EB', textTransform: 'none', fontWeight: 700, '&:hover': { bgcolor: '#1D4ED8' } }}
                    >
                      Lưu CV
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<Download size={16} />}
                      onClick={handlePrint}
                      sx={{ borderColor: '#CBD5E1', color: '#334155', textTransform: 'none' }}
                    >
                      Tải PDF
                    </Button>
                    {selectedCvId && (
                      <IconButton aria-label="Xóa CV" disabled={saving} onClick={() => void handleDelete()} sx={{ color: '#DC2626' }}>
                        <Trash2 size={18} />
                      </IconButton>
                    )}
                  </>
                )}
              </Stack>
            </Box>
            {error && <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>{error}</Alert>}
          </Box>

          <Box sx={{ mt: 3, display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'minmax(360px, 0.9fr) minmax(520px, 1.1fr)' }, gap: 2.5, alignItems: 'start' }}>
            {builderStep === 'template' ? (
              <Box className={styles.controls}>
                <Paper elevation={0} sx={{ p: { xs: 2, sm: 2.5 }, border: '1px solid #E2E8F0', borderRadius: 3 }}>
                  <Typography sx={{ color: '#172554', fontSize: '1.1rem', fontWeight: 750 }}>
                    Chọn mẫu phù hợp với bạn
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.5, mb: 2, color: '#64748B', lineHeight: 1.6 }}>
                    Bạn có thể đổi mẫu bất cứ lúc nào. Nội dung đã nhập sẽ được giữ nguyên.
                  </Typography>
                  <CandidateCvTemplateGallery
                    layout="grid"
                    selectedTemplate={template}
                    onSelect={(nextTemplate) => {
                      setTemplate(nextTemplate);
                      setDirty(true);
                    }}
                  />
                  <Button
                    fullWidth
                    variant="contained"
                    endIcon={<ArrowRight size={16} />}
                    onClick={() => setBuilderStep('edit')}
                    sx={{ mt: 2, py: 1.2, bgcolor: '#2563EB', fontWeight: 700, textTransform: 'none', '&:hover': { bgcolor: '#1D4ED8' } }}
                  >
                    Tiếp tục chỉnh sửa từng mục
                  </Button>
                </Paper>
              </Box>
            ) : (
            <Box className={styles.controls}>
              <Box
                component="fieldset"
                disabled={saving}
                sx={{ m: 0, p: 0, border: 0, minWidth: 0, display: 'grid', gap: 2 }}
              >
              <Paper elevation={0} sx={{ p: { xs: 2, sm: 2.5 }, border: '1px solid #E2E8F0', borderRadius: 3 }}>
                <Typography sx={{ color: '#172554', fontWeight: 750 }}>Thông tin cơ bản</Typography>
                <TextField
                  label="Tên CV"
                  value={title}
                  onChange={(event) => { setTitle(event.target.value); setDirty(true); }}
                  fullWidth
                  size="small"
                  sx={{ mt: 2 }}
                  slotProps={{ htmlInput: { maxLength: 120 } }}
                />
              </Paper>

              <Paper elevation={0} sx={{ p: { xs: 2, sm: 2.5 }, border: '1px solid #E2E8F0', borderRadius: 3 }}>
                <Typography sx={{ color: '#172554', fontWeight: 750 }}>Thông tin cá nhân</Typography>
                <Box sx={{ mt: 1.75, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 1.5 }}>
                  <TextField
                    label="Họ và tên"
                    required
                    value={content.fullName}
                    onChange={(event) => updateContent('fullName', event.target.value)}
                    size="small"
                    fullWidth
                  />
                  <TextField
                    label="Chức danh / vị trí mong muốn"
                    required
                    value={content.headline}
                    onChange={(event) => updateContent('headline', event.target.value)}
                    size="small"
                    fullWidth
                  />
                  <TextField
                    label="Email"
                    type="email"
                    required
                    value={content.email}
                    onChange={(event) => updateContent('email', event.target.value)}
                    size="small"
                    fullWidth
                  />
                  <TextField
                    label="Số điện thoại"
                    value={content.phone}
                    onChange={(event) => updateContent('phone', event.target.value)}
                    size="small"
                    fullWidth
                  />
                  <TextField
                    label="Địa điểm"
                    value={content.location}
                    onChange={(event) => updateContent('location', event.target.value)}
                    size="small"
                    fullWidth
                    sx={{ gridColumn: { sm: '1 / -1' } }}
                  />
                </Box>
                <TextField
                  label="Giới thiệu bản thân"
                  value={content.summary}
                  onChange={(event) => updateContent('summary', event.target.value)}
                  multiline
                  minRows={3}
                  fullWidth
                  sx={{ mt: 1.5 }}
                  helperText="Tóm tắt thế mạnh và định hướng nghề nghiệp trong 2–4 câu."
                />
              </Paper>

              <Paper elevation={0} sx={{ p: { xs: 2, sm: 2.5 }, border: '1px solid #E2E8F0', borderRadius: 3 }}>
                <Typography sx={{ color: '#172554', fontWeight: 750 }}>Thứ tự mục trên CV</Typography>
                <Typography variant="body2" sx={{ mt: 0.4, mb: 1.25, color: '#64748B' }}>
                  Dùng mũi tên để sắp xếp thứ tự hiển thị trên bản xem trước và PDF.
                </Typography>
                <Box role="list" aria-label="Thứ tự các mục CV" sx={{ display: 'grid', gap: 0.75 }}>
                  {normalizeSectionOrder(content.sectionOrder).map((section, index, sections) => (
                    <Box
                      key={section}
                      role="listitem"
                      sx={{
                        minHeight: 44,
                        px: 1.25,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        border: '1px solid #E2E8F0',
                        borderRadius: 1.5,
                        bgcolor: '#FFFFFF',
                      }}
                    >
                      <Typography variant="body2" sx={{ color: '#334155', fontWeight: 650 }}>
                        {index + 1}. {SECTION_LABELS[section]}
                      </Typography>
                      <Box sx={{ display: 'flex' }}>
                        <IconButton
                          size="small"
                          aria-label={`Chuyển mục ${SECTION_LABELS[section]} lên`}
                          disabled={index === 0}
                          onClick={() => moveSection(section, -1)}
                        >
                          <ChevronUp size={17} />
                        </IconButton>
                        <IconButton
                          size="small"
                          aria-label={`Chuyển mục ${SECTION_LABELS[section]} xuống`}
                          disabled={index === sections.length - 1}
                          onClick={() => moveSection(section, 1)}
                        >
                          <ChevronDown size={17} />
                        </IconButton>
                      </Box>
                    </Box>
                  ))}
                </Box>
              </Paper>

              <Paper elevation={0} sx={{ p: { xs: 2, sm: 2.5 }, border: '1px solid #E2E8F0', borderRadius: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                  <Typography sx={{ color: '#172554', fontWeight: 750 }}>Kinh nghiệm làm việc</Typography>
                  <Button
                    size="small"
                    startIcon={<Plus size={15} />}
                    onClick={() => updateContent('experiences', [...content.experiences, createExperience()])}
                    sx={{ color: '#1D4ED8', textTransform: 'none' }}
                  >
                    Thêm
                  </Button>
                </Box>
                {content.experiences.map((item, index) => (
                  <Box key={`experience-${index}`} sx={{ mt: 2, p: 1.5, border: '1px solid #E2E8F0', borderRadius: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" sx={{ color: '#475569', fontWeight: 700 }}>Vị trí {index + 1}</Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <IconButton
                          aria-label={`Chuyển kinh nghiệm ${index + 1} lên`}
                          size="small"
                          disabled={index === 0}
                          onClick={() => updateContent('experiences', moveListItem(content.experiences, index, -1))}
                        >
                          <ChevronUp size={16} />
                        </IconButton>
                        <IconButton
                          aria-label={`Chuyển kinh nghiệm ${index + 1} xuống`}
                          size="small"
                          disabled={index === content.experiences.length - 1}
                          onClick={() => updateContent('experiences', moveListItem(content.experiences, index, 1))}
                        >
                          <ChevronDown size={16} />
                        </IconButton>
                        <IconButton
                          aria-label={`Xóa kinh nghiệm ${index + 1}`}
                          size="small"
                          onClick={() => updateContent('experiences', content.experiences.filter((_, itemIndex) => itemIndex !== index))}
                          sx={{ color: '#94A3B8' }}
                        >
                          <X size={15} />
                        </IconButton>
                      </Box>
                    </Box>
                    <Box sx={{ mt: 1, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 1.25 }}>
                      <TextField label="Chức danh" value={item.position} onChange={(event) => {
                        const experiences = content.experiences.map((entry, itemIndex) => itemIndex === index ? { ...entry, position: event.target.value } : entry);
                        updateContent('experiences', experiences);
                      }} size="small" fullWidth />
                      <TextField label="Công ty" value={item.company} onChange={(event) => {
                        const experiences = content.experiences.map((entry, itemIndex) => itemIndex === index ? { ...entry, company: event.target.value } : entry);
                        updateContent('experiences', experiences);
                      }} size="small" fullWidth />
                      <TextField label="Từ" placeholder="MM/YYYY" value={item.startDate} onChange={(event) => {
                        const experiences = content.experiences.map((entry, itemIndex) => itemIndex === index ? { ...entry, startDate: event.target.value } : entry);
                        updateContent('experiences', experiences);
                      }} size="small" fullWidth />
                      <TextField label="Đến" placeholder="MM/YYYY hoặc Hiện tại" value={item.endDate} onChange={(event) => {
                        const experiences = content.experiences.map((entry, itemIndex) => itemIndex === index ? { ...entry, endDate: event.target.value } : entry);
                        updateContent('experiences', experiences);
                      }} size="small" fullWidth />
                    </Box>
                    <TextField label="Mô tả thành tựu, trách nhiệm" value={item.details} onChange={(event) => {
                      const experiences = content.experiences.map((entry, itemIndex) => itemIndex === index ? { ...entry, details: event.target.value } : entry);
                      updateContent('experiences', experiences);
                    }} multiline minRows={2} size="small" fullWidth sx={{ mt: 1.25 }} />
                  </Box>
                ))}
                {content.experiences.length === 0 && <Typography variant="body2" sx={{ mt: 1, color: '#94A3B8' }}>Thêm kinh nghiệm để nhà tuyển dụng hiểu rõ hơn về bạn.</Typography>}
              </Paper>

              <Paper elevation={0} sx={{ p: { xs: 2, sm: 2.5 }, border: '1px solid #E2E8F0', borderRadius: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                  <Typography sx={{ color: '#172554', fontWeight: 750 }}>Học vấn</Typography>
                  <Button
                    size="small"
                    startIcon={<Plus size={15} />}
                    onClick={() => updateContent('education', [...content.education, createEducation()])}
                    sx={{ color: '#1D4ED8', textTransform: 'none' }}
                  >
                    Thêm
                  </Button>
                </Box>
                {content.education.map((item, index) => (
                  <Box key={`education-${index}`} sx={{ mt: 2, p: 1.5, border: '1px solid #E2E8F0', borderRadius: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" sx={{ color: '#475569', fontWeight: 700 }}>Học vấn {index + 1}</Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <IconButton
                          aria-label={`Chuyển học vấn ${index + 1} lên`}
                          size="small"
                          disabled={index === 0}
                          onClick={() => updateContent('education', moveListItem(content.education, index, -1))}
                        >
                          <ChevronUp size={16} />
                        </IconButton>
                        <IconButton
                          aria-label={`Chuyển học vấn ${index + 1} xuống`}
                          size="small"
                          disabled={index === content.education.length - 1}
                          onClick={() => updateContent('education', moveListItem(content.education, index, 1))}
                        >
                          <ChevronDown size={16} />
                        </IconButton>
                        <IconButton
                          aria-label={`Xóa học vấn ${index + 1}`}
                          size="small"
                          onClick={() => updateContent('education', content.education.filter((_, itemIndex) => itemIndex !== index))}
                          sx={{ color: '#94A3B8' }}
                        >
                          <X size={15} />
                        </IconButton>
                      </Box>
                    </Box>
                    <Box sx={{ mt: 1, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 1.25 }}>
                      <TextField label="Bằng cấp / chuyên ngành" value={item.degree} onChange={(event) => {
                        const education = content.education.map((entry, itemIndex) => itemIndex === index ? { ...entry, degree: event.target.value } : entry);
                        updateContent('education', education);
                      }} size="small" fullWidth />
                      <TextField label="Trường" value={item.school} onChange={(event) => {
                        const education = content.education.map((entry, itemIndex) => itemIndex === index ? { ...entry, school: event.target.value } : entry);
                        updateContent('education', education);
                      }} size="small" fullWidth />
                      <TextField label="Từ" placeholder="MM/YYYY" value={item.startDate} onChange={(event) => {
                        const education = content.education.map((entry, itemIndex) => itemIndex === index ? { ...entry, startDate: event.target.value } : entry);
                        updateContent('education', education);
                      }} size="small" fullWidth />
                      <TextField label="Đến" placeholder="MM/YYYY" value={item.endDate} onChange={(event) => {
                        const education = content.education.map((entry, itemIndex) => itemIndex === index ? { ...entry, endDate: event.target.value } : entry);
                        updateContent('education', education);
                      }} size="small" fullWidth />
                    </Box>
                    <TextField label="Thành tích / nội dung liên quan" value={item.details} onChange={(event) => {
                      const education = content.education.map((entry, itemIndex) => itemIndex === index ? { ...entry, details: event.target.value } : entry);
                      updateContent('education', education);
                    }} size="small" fullWidth sx={{ mt: 1.25 }} />
                  </Box>
                ))}
              </Paper>

              <Paper elevation={0} sx={{ p: { xs: 2, sm: 2.5 }, border: '1px solid #E2E8F0', borderRadius: 3 }}>
                <Typography sx={{ color: '#172554', fontWeight: 750 }}>Kỹ năng</Typography>
                <TextField
                  label="Danh sách kỹ năng"
                  value={content.skills.join(', ')}
                  onChange={(event) => updateContent(
                    'skills',
                    event.target.value.split(',').map((skill) => skill.trim()).filter(Boolean).slice(0, 40)
                  )}
                  fullWidth
                  size="small"
                  sx={{ mt: 1.5 }}
                  helperText="Phân tách kỹ năng bằng dấu phẩy."
                />
              </Paper>

              </Box>
            </Box>
            )}

            <Box sx={{ position: { lg: 'sticky' }, top: { lg: 24 }, minWidth: 0 }}>
              <Box className={styles.controls} sx={{ mb: 1.25, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography sx={{ color: '#172554', fontWeight: 750 }}>Xem trước CV</Typography>
                  <Typography variant="caption" sx={{ color: '#64748B' }}>Khổ giấy A4 · cập nhật trực tiếp</Typography>
                </Box>
                {dirty && <Typography variant="caption" sx={{ color: '#B45309' }}>Có thay đổi chưa lưu</Typography>}
              </Box>
              <Box className={styles.printArea}>
                <CandidateCvPreview content={content} template={template} />
              </Box>
            </Box>
          </Box>
        </Container>
        <Snackbar open={Boolean(toast)} autoHideDuration={3500} onClose={() => setToast('')} message={toast} />
      </Box>
    </CandidateSiteLayout>
  );
}

export default function CandidateCvBuilderPage() {
  return <CandidateCvBuilderPageContent />;
}

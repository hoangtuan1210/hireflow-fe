'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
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
  MenuItem,
  Chip,
  FormControlLabel,
  Switch,
  Alert,
  Snackbar,
  CircularProgress,
} from '@mui/material';
import NextLink from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { jobService } from '@/services/jobService';
import {
  ArrowLeft,
  Eye,
  Check,
  Plus,
  X,
  MapPin,
  DollarSign,
  Calendar,
} from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import { jobContentToHtml, jobContentToPlainText } from '@/utils/jobContent';

const RichTextEditor = dynamic(() => import('@/components/common/RichTextEditor'), {
  ssr: false,
});

const DEPARTMENTS = [
  'Engineering / Công nghệ',
  'Product / Sản phẩm',
  'Design / Thiết kế UI-UX',
  'Marketing & Growth',
  'Sales & Kinh doanh',
  'Human Resources / Tuyển dụng',
  'Finance & Vận hành',
];

const EMPLOYMENT_TYPES = [
  { value: 'FULL_TIME', label: 'Toàn thời gian (Full-time)' },
  { value: 'PART_TIME', label: 'Bán thời gian (Part-time)' },
  { value: 'CONTRACT', label: 'Hợp đồng / Freelance' },
  { value: 'INTERNSHIP', label: 'Thực tập sinh (Internship)' },
];

const EXPERIENCE_LEVELS = [
  'Fresher / Mới tốt nghiệp',
  'Junior (1 - 2 năm)',
  'Middle (2 - 4 năm)',
  'Senior (4 - 6 năm)',
  'Lead / Trưởng nhóm (6+ năm)',
  'Director / Quản lý cấp cao',
];

const LOCATIONS = [
  'Hà Nội (Trực tiếp)',
  'Hà Nội (Hybrid)',
  'TP. Hồ Chí Minh (Trực tiếp)',
  'TP. Hồ Chí Minh (Hybrid)',
  'Đà Nẵng',
  'Làm việc từ xa (Remote)',
];

const SUGGESTED_SKILLS = [
  'React',
  'TypeScript',
  'Next.js',
  'Golang',
  'Node.js',
  'Java / Spring Boot',
  'PostgreSQL',
  'Docker',
  'Kubernetes',
  'AWS',
  'System Design',
  'Figma',
  'Agile / Scrum',
];

export default function CreateJobPage() {
  const router = useRouter();
  const params = useParams();
  const jobId = params?.id as string | undefined;
  const isEditMode = Boolean(jobId);

  // Form State
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [department, setDepartment] = useState('Engineering / Công nghệ');
  const [employmentType, setEmploymentType] = useState('FULL_TIME');
  const [experienceLevel, setExperienceLevel] = useState('Senior (4 - 6 năm)');
  const [location, setLocation] = useState('Hà Nội (Hybrid)');
  const [isNegotiable, setIsNegotiable] = useState(false);
  const [salaryMin, setSalaryMin] = useState('30000000');
  const [salaryMax, setSalaryMax] = useState('50000000');
  const [currency, setCurrency] = useState('VND');
  const [deadline, setDeadline] = useState('2026-12-31');
  const [headcount, setHeadcount] = useState('2');

  // Skills Tag State
  const [skills, setSkills] = useState<string[]>(['React', 'TypeScript', 'Node.js']);
  const [skillInput, setSkillInput] = useState('');

  // JD Contents
  const [description, setDescription] = useState(jobContentToHtml(
    'Chúng tôi đang tìm kiếm Senior Fullstack Engineer tài năng để tham gia phát triển nền tảng HireFlow ATS phục vụ hàng nghìn doanh nghiệp.'
  ));
  const [responsibilities, setResponsibilities] = useState(jobContentToHtml(
    '- Thiết kế, phát triển và tối ưu hóa hệ thống backend microservices và frontend web application.\n- Tối ưu hiệu năng, bảo mật cơ sở dữ liệu PostgreSQL và đảm bảo độ trễ thấp dưới 100ms.\n- Phối hợp chặt chẽ với Product Manager và UI/UX Designer trong quy trình Agile Scrum.'
  ));
  const [requirements, setRequirements] = useState(jobContentToHtml(
    '- Tối thiểu 4+ năm kinh nghiệm làm việc với React, TypeScript và các ngôn ngữ backend (Go, Node.js hoặc Java).\n- Hiểu sâu về kiến trúc hệ thống phân tán, RESTful API và cơ sở dữ liệu quan hệ.\n- Tinh thần trách nhiệm cao, khả năng giải quyết vấn đề độc lập và chủ động.'
  ));
  const [benefits, setBenefits] = useState(jobContentToHtml(
    '- Mức thu nhập cạnh tranh theo năng lực, thưởng hiệu quả kinh doanh và lương tháng 13.\n- Gói bảo hiểm sức khỏe cao cấp cho nhân viên và người thân.\n- Môi trường làm việc linh hoạt (Hybrid), máy tính xách tay cấu hình cao đời mới.'
  ));

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!jobId) return;

    const loadJob = async () => {
      try {
        setLoading(true);
        const res = await jobService.getJobById(jobId);
        const job = res.data;
        setTitle(job.title ?? '');
        setSlug(job.slug ?? '');
        setEmploymentType(job.employmentType ?? 'FULL_TIME');
        setExperienceLevel(job.experienceLevel ?? 'Senior (4 - 6 năm)');
        setLocation(job.location ?? 'Hà Nội (Hybrid)');
        setIsNegotiable(!job.salaryMin && !job.salaryMax);
        setSalaryMin(job.salaryMin ? String(job.salaryMin) : '');
        setSalaryMax(job.salaryMax ? String(job.salaryMax) : '');
        setCurrency(job.currency ?? 'VND');
        setDeadline(job.deadline ? String(job.deadline).slice(0, 10) : '');
        setSkills(job.skills ?? []);

        const responsibilityMarker = '\n\n### Trách nhiệm công việc\n';
        const descriptionText = job.description ?? '';
        if (descriptionText.includes(responsibilityMarker)) {
          const [summary, responsibilitiesText] = descriptionText.split(responsibilityMarker);
          setDescription(jobContentToHtml(summary));
          setResponsibilities(jobContentToHtml(responsibilitiesText));
        } else {
          setDescription(jobContentToHtml(descriptionText));
          setResponsibilities('');
        }
        setRequirements(jobContentToHtml(job.requirements));
        setBenefits(jobContentToHtml(job.benefits));
      } catch (err: unknown) {
        const response = err as { response?: { data?: { message?: string } } };
        setErrorMessage(response.response?.data?.message || 'Không thể tải thông tin tin tuyển dụng');
      } finally {
        setLoading(false);
      }
    };

    loadJob();
  }, [jobId]);

  // Auto-generate slug when title changes
  const handleTitleChange = (val: string) => {
    setTitle(val);
    const generatedSlug = val
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[đĐ]/g, 'd')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-');
    setSlug(generatedSlug);
  };

  const handleAddSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills((prev) => [...prev, trimmed]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills((prev) => prev.filter((s) => s !== skillToRemove));
  };

  const submitJob = async (jobStatus: 'PUBLISHED' | 'DRAFT') => {
    if (!title.trim()) {
      setErrorMessage('Vui lòng nhập tên vị trí tuyển dụng');
      return;
    }
    if (!jobContentToPlainText(description)) {
      setErrorMessage('Vui lòng nhập mô tả công việc');
      return;
    }

    try {
      setLoading(true);
      setErrorMessage(null);

      const fullDescription = jobContentToPlainText(responsibilities)
        ? `${description.trim()}\n\n### Trách nhiệm công việc\n${responsibilities.trim()}`
        : description.trim();

      const payload = {
        title: title.trim(),
        slug: slug.trim() || undefined,
        description: fullDescription,
        requirements: jobContentToPlainText(requirements) ? requirements.trim() : undefined,
        benefits: jobContentToPlainText(benefits) ? benefits.trim() : undefined,
        location: location || undefined,
        employmentType,
        experienceLevel,
        salaryMin: isNegotiable || !salaryMin ? null : Number(salaryMin),
        salaryMax: isNegotiable || !salaryMax ? null : Number(salaryMax),
        currency,
        status: jobStatus,
        deadline: deadline || undefined,
        skills,
      };

      if (isEditMode && jobId) {
        await jobService.updateJob(jobId, payload);
      } else {
        await jobService.createJob(payload);
      }

      setToastMessage(
        isEditMode
          ? 'Đã cập nhật tin tuyển dụng thành công!'
          : jobStatus === 'PUBLISHED'
            ? 'Tin tuyển dụng đã được xuất bản thành công!'
            : 'Đã lưu bản nháp tin tuyển dụng thành công!'
      );

      setTimeout(() => {
        router.push('/jobs');
      }, 1000);
    } catch (err: unknown) {
      console.error(isEditMode ? 'Failed to update job:' : 'Failed to create job:', err);
      const error = err as { response?: { data?: { message?: string } }; message?: string };
      const msg = error.response?.data?.message || error.message || (isEditMode
        ? 'Không thể cập nhật tin tuyển dụng'
        : 'Không thể tạo tin tuyển dụng');
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = () => submitJob('PUBLISHED');
  const handleSaveDraft = () => submitJob('DRAFT');

  return (
    <Box sx={{ pb: 5 }}>
      {/* Page Header */}
      <PageHeader
        title={isEditMode ? 'Chỉnh sửa tin tuyển dụng' : 'Đăng tin tuyển dụng mới'}
        subtitle={isEditMode
          ? 'Cập nhật thông tin, yêu cầu và trạng thái của tin tuyển dụng'
          : 'Soạn thảo yêu cầu vị trí, mức lương và công bố tin lên cổng tuyển dụng'}
        breadcrumbs={[
          { label: 'HireFlow', href: '/dashboard' },
          { label: 'Tin tuyển dụng', href: '/jobs' },
          { label: isEditMode ? 'Chỉnh sửa' : 'Tạo mới' },
        ]}
        actions={
          <>
            <Button
              component={NextLink}
              href="/jobs"
              variant="outlined"
              size="small"
              startIcon={<ArrowLeft size={14} />}
              sx={{
                color: '#18181B',
                borderColor: '#E4E4E7',
                borderRadius: 1.5,
                height: 32,
                fontSize: '0.8125rem',
                fontWeight: 500,
                '&:hover': { bgcolor: '#F4F4F5' },
              }}
            >
              Hủy bỏ
            </Button>

            <Button
              variant="outlined"
              size="small"
              onClick={handleSaveDraft}
              disabled={loading}
              sx={{
                color: '#18181B',
                borderColor: '#E4E4E7',
                borderRadius: 1.5,
                height: 32,
                fontSize: '0.8125rem',
                fontWeight: 500,
                bgcolor: '#FFFFFF',
                '&:hover': { bgcolor: '#F4F4F5' },
              }}
            >
              Lưu nháp
            </Button>

            <Button
              variant="contained"
              size="small"
              onClick={handlePublish}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={14} color="inherit" /> : <Check size={14} />}
              sx={{
                bgcolor: '#2563EB',
                color: '#FFFFFF',
                borderRadius: 1.5,
                height: 32,
                fontSize: '0.8125rem',
                fontWeight: 500,
                '&:hover': { bgcolor: '#1D4ED8' },
              }}
            >
              {loading ? 'Đang xử lý...' : (isEditMode ? 'Cập nhật tin' : 'Xuất bản tin')}
            </Button>
          </>
        }
      />

      <Grid container spacing={2.5}>
        {/* Left Form: Main Inputs (8 cols) */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {/* 1. Basic Info */}
            <Card>
              <CardHeader
                title={<Typography variant="h6" sx={{ fontWeight: 600, fontSize: '0.9375rem', color: '#09090B' }}>1. Thông tin chung về vị trí</Typography>}
                subheader="Tên chức danh, phòng ban và hình thức tuyển dụng"
                slotProps={{ subheader: { sx: { fontSize: '0.75rem', color: '#71717A' } } }}
                sx={{ p: 2, pb: 1 }}
              />
              <Divider />
              <CardContent sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField
                  label="Tên vị trí tuyển dụng *"
                  placeholder="Ví dụ: Senior Fullstack Engineer (React / Go)"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  fullWidth
                  size="small"
                />

                <TextField
                  label="Đường dẫn định danh (Slug URL)"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  fullWidth
                  size="small"
                  helperText="URL: hireflow.io/careers/techcorp/{slug}"
                />

                <Grid container spacing={1.5}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      select
                      label="Phòng ban"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      fullWidth
                      size="small"
                    >
                      {DEPARTMENTS.map((dept) => (
                        <MenuItem key={dept} value={dept} sx={{ fontSize: '0.8125rem' }}>
                          {dept}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      select
                      label="Hình thức làm việc"
                      value={employmentType}
                      onChange={(e) => setEmploymentType(e.target.value)}
                      fullWidth
                      size="small"
                    >
                      {EMPLOYMENT_TYPES.map((type) => (
                        <MenuItem key={type.value} value={type.value} sx={{ fontSize: '0.8125rem' }}>
                          {type.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                </Grid>

                <Grid container spacing={1.5}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      select
                      label="Địa điểm làm việc"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      fullWidth
                      size="small"
                    >
                      {LOCATIONS.map((loc) => (
                        <MenuItem key={loc} value={loc} sx={{ fontSize: '0.8125rem' }}>
                          {loc}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      select
                      label="Kinh nghiệm yêu cầu"
                      value={experienceLevel}
                      onChange={(e) => setExperienceLevel(e.target.value)}
                      fullWidth
                      size="small"
                    >
                      {EXPERIENCE_LEVELS.map((lvl) => (
                        <MenuItem key={lvl} value={lvl} sx={{ fontSize: '0.8125rem' }}>
                          {lvl}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* 2. Salary & Headcount */}
            <Card>
              <CardHeader
                title={<Typography variant="h6" sx={{ fontWeight: 600, fontSize: '0.9375rem', color: '#09090B' }}>2. Đãi ngộ & Thời hạn tuyển dụng</Typography>}
                subheader="Khung lương ngân sách và hạn chót nhận CV"
                slotProps={{ subheader: { sx: { fontSize: '0.75rem', color: '#71717A' } } }}
                sx={{ p: 2, pb: 1 }}
              />
              <Divider />
              <CardContent sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <FormControlLabel
                  control={
                    <Switch
                      size="small"
                      checked={isNegotiable}
                      onChange={(e) => setIsNegotiable(e.target.checked)}
                    />
                  }
                  label={<Typography variant="body2" sx={{ fontSize: '0.8125rem' }}>Mức lương thỏa thuận (Không công khai dải lương cụ thể)</Typography>}
                />

                {!isNegotiable && (
                  <Grid container spacing={1.5}>
                    <Grid size={{ xs: 12, sm: 5 }}>
                      <TextField
                        label="Lương tối thiểu"
                        type="number"
                        value={salaryMin}
                        onChange={(e) => setSalaryMin(e.target.value)}
                        fullWidth
                        size="small"
                        helperText={salaryMin ? `${(Number(salaryMin) / 1000000).toLocaleString()} triệu VND` : ''}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 5 }}>
                      <TextField
                        label="Lương tối đa"
                        type="number"
                        value={salaryMax}
                        onChange={(e) => setSalaryMax(e.target.value)}
                        fullWidth
                        size="small"
                        helperText={salaryMax ? `${(Number(salaryMax) / 1000000).toLocaleString()} triệu VND` : ''}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 2 }}>
                      <TextField
                        select
                        label="Tiền tệ"
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value)}
                        fullWidth
                        size="small"
                      >
                        <MenuItem value="VND">VND</MenuItem>
                        <MenuItem value="USD">USD</MenuItem>
                      </TextField>
                    </Grid>
                  </Grid>
                )}

                <Grid container spacing={1.5}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      label="Hạn nộp hồ sơ"
                      type="date"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      fullWidth
                      size="small"
                      slotProps={{ inputLabel: { shrink: true } }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      label="Chỉ tiêu số lượng tuyển (Headcount)"
                      type="number"
                      value={headcount}
                      onChange={(e) => setHeadcount(e.target.value)}
                      fullWidth
                      size="small"
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* 3. Skills */}
            <Card>
              <CardHeader
                title={<Typography variant="h6" sx={{ fontWeight: 600, fontSize: '0.9375rem', color: '#09090B' }}>3. Kỹ năng trọng tâm (Tags)</Typography>}
                subheader="Các từ khóa kỹ thuật giúp lọc CV và ghép nối ứng viên phù hợp"
                slotProps={{ subheader: { sx: { fontSize: '0.75rem', color: '#71717A' } } }}
                sx={{ p: 2, pb: 1 }}
              />
              <Divider />
              <CardContent sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                {/* Active Skills */}
                <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', minHeight: 32 }}>
                  {skills.map((skill) => (
                    <Chip
                      key={skill}
                      label={skill}
                      size="small"
                      onDelete={() => handleRemoveSkill(skill)}
                      deleteIcon={<X size={12} />}
                      sx={{
                        bgcolor: '#F4F4F5',
                        color: '#18181B',
                        border: '1px solid #E4E4E7',
                        fontWeight: 500,
                        fontSize: '0.75rem',
                      }}
                    />
                  ))}
                </Box>

                {/* Input new skill */}
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <TextField
                    placeholder="Gõ tên kỹ năng rồi bấm Thêm (ví dụ: Python, AWS, Figma)..."
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSkill(skillInput);
                      }
                    }}
                    fullWidth
                    size="small"
                  />
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<Plus size={14} />}
                    onClick={() => handleAddSkill(skillInput)}
                    sx={{ flexShrink: 0, borderColor: '#E4E4E7', color: '#18181B' }}
                  >
                    Thêm
                  </Button>
                </Box>

                {/* Suggested skills */}
                <Box>
                  <Typography variant="caption" sx={{ color: '#71717A', display: 'block', mb: 0.75 }}>
                    Gợi ý kỹ năng phổ biến:
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                    {SUGGESTED_SKILLS.filter((s) => !skills.includes(s)).slice(0, 8).map((s) => (
                      <Chip
                        key={s}
                        label={`+ ${s}`}
                        size="small"
                        onClick={() => handleAddSkill(s)}
                        sx={{
                          cursor: 'pointer',
                          bgcolor: '#FFFFFF',
                          border: '1px dashed #D4D4D8',
                          color: '#52525B',
                          fontSize: '0.6875rem',
                          '&:hover': { bgcolor: '#F4F4F5', borderColor: '#A1A1AA' },
                        }}
                      />
                    ))}
                  </Box>
                </Box>
              </CardContent>
            </Card>

            {/* 4. Detailed JD Content */}
            <Card>
              <CardHeader
                title={<Typography variant="h6" sx={{ fontWeight: 600, fontSize: '0.9375rem', color: '#09090B' }}>4. Nội dung bản mô tả công việc (JD)</Typography>}
                subheader="Chi tiết trách nhiệm, yêu cầu năng lực và phúc lợi"
                slotProps={{ subheader: { sx: { fontSize: '0.75rem', color: '#71717A' } } }}
                sx={{ p: 2, pb: 1 }}
              />
              <Divider />
              <CardContent sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.75 }}>
                    Mô tả tổng quan vị trí (Overview)
                  </Typography>
                  <RichTextEditor
                    value={description}
                    onChange={setDescription}
                    placeholder="Nhập mô tả tổng quan vị trí..."
                  />
                </Box>

                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.75 }}>
                    Trách nhiệm công việc (Key Responsibilities)
                  </Typography>
                  <RichTextEditor
                    value={responsibilities}
                    onChange={setResponsibilities}
                    placeholder="Nhập các trách nhiệm công việc..."
                  />
                </Box>

                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.75 }}>
                    Yêu cầu ứng viên (Requirements & Qualifications)
                  </Typography>
                  <RichTextEditor
                    value={requirements}
                    onChange={setRequirements}
                    placeholder="Nhập yêu cầu và năng lực ứng viên..."
                  />
                </Box>

                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.75 }}>
                    Quyền lợi & Phúc lợi (Benefits & Perks)
                  </Typography>
                  <RichTextEditor
                    value={benefits}
                    onChange={setBenefits}
                    placeholder="Nhập quyền lợi và phúc lợi..."
                  />
                </Box>
              </CardContent>
            </Card>
          </Box>
        </Grid>

        {/* Right Sidebar: Live Preview & Completion Checklist (4 cols) */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Box sx={{ position: 'sticky', top: 80, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {/* Live Job Card Preview */}
            <Card>
              <CardHeader
                title={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Eye size={15} color="#71717A" />
                    <Typography variant="body2" sx={{ fontWeight: 600, color: '#09090B' }}>
                      Xem trước thẻ tuyển dụng
                    </Typography>
                  </Box>
                }
                subheader="Hiển thị trên trang Careers của ứng viên"
                slotProps={{ subheader: { sx: { fontSize: '0.6875rem' } } }}
                sx={{ p: 2, pb: 1 }}
              />
              <Divider />
              <CardContent sx={{ p: 2 }}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 1.5,
                    bgcolor: '#FAFAFA',
                    border: '1px solid #E4E4E7',
                  }}
                >
                  <Typography variant="body1" sx={{ fontWeight: 600, color: '#09090B', mb: 0.5, fontSize: '0.9375rem' }}>
                    {title || 'Tên vị trí tuyển dụng'}
                  </Typography>

                  <Typography variant="caption" sx={{ color: '#71717A', display: 'block', mb: 1.5 }}>
                    {department} • {experienceLevel}
                  </Typography>

                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, mb: 1.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <MapPin size={13} color="#A1A1AA" />
                      <Typography variant="caption" sx={{ color: '#52525B' }}>
                        {location}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <DollarSign size={13} color="#A1A1AA" />
                      <Typography variant="caption" sx={{ color: '#15803D', fontWeight: 600 }}>
                        {isNegotiable
                          ? 'Mức lương thỏa thuận'
                          : `${(Number(salaryMin) / 1000000).toFixed(0)} - ${(Number(salaryMax) / 1000000).toFixed(0)} triệu ${currency}`}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <Calendar size={13} color="#A1A1AA" />
                      <Typography variant="caption" sx={{ color: '#71717A' }}>
                        Hạn nộp: {deadline || 'Chưa đặt'}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Skills tags preview */}
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', pt: 1, borderTop: '1px solid #E4E4E7' }}>
                    {skills.slice(0, 4).map((s) => (
                      <Box
                        key={s}
                        sx={{
                          px: 0.6,
                          py: 0.15,
                          borderRadius: 1,
                          bgcolor: '#FFFFFF',
                          border: '1px solid #E4E4E7',
                          color: '#52525B',
                          fontSize: '0.6875rem',
                        }}
                      >
                        {s}
                      </Box>
                    ))}
                    {skills.length > 4 && (
                      <Typography variant="caption" sx={{ color: '#A1A1AA', fontSize: '0.6875rem', alignSelf: 'center' }}>
                        +{skills.length - 4} kỹ năng
                      </Typography>
                    )}
                  </Box>
                </Box>
              </CardContent>
            </Card>

            {/* Checklist */}
            <Card sx={{ p: 2 }}>
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#09090B', mb: 1.5 }}>
                Độ hoàn thiện tin tuyển dụng
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box
                    sx={{
                      width: 14,
                      height: 14,
                      borderRadius: '50%',
                      bgcolor: title ? '#16A34A' : '#E4E4E7',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#FFFFFF',
                    }}
                  >
                    {title && <Check size={10} />}
                  </Box>
                  <Typography variant="caption" sx={{ color: title ? '#27272A' : '#A1A1AA', fontWeight: title ? 500 : 400 }}>
                    Tiêu đề vị trí tuyển dụng
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box
                    sx={{
                      width: 14,
                      height: 14,
                      borderRadius: '50%',
                      bgcolor: isNegotiable || (salaryMin && salaryMax) ? '#16A34A' : '#E4E4E7',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#FFFFFF',
                    }}
                  >
                    {(isNegotiable || (salaryMin && salaryMax)) && <Check size={10} />}
                  </Box>
                  <Typography variant="caption" sx={{ color: isNegotiable || (salaryMin && salaryMax) ? '#27272A' : '#A1A1AA' }}>
                    Khung lương đãi ngộ
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box
                    sx={{
                      width: 14,
                      height: 14,
                      borderRadius: '50%',
                      bgcolor: skills.length >= 2 ? '#16A34A' : '#E4E4E7',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#FFFFFF',
                    }}
                  >
                    {skills.length >= 2 && <Check size={10} />}
                  </Box>
                  <Typography variant="caption" sx={{ color: skills.length >= 2 ? '#27272A' : '#A1A1AA' }}>
                    Tối thiểu 2 kỹ năng yêu cầu ({skills.length}/2)
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box
                    sx={{
                      width: 14,
                      height: 14,
                      borderRadius: '50%',
                      bgcolor: description && requirements ? '#16A34A' : '#E4E4E7',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#FFFFFF',
                    }}
                  >
                    {description && requirements && <Check size={10} />}
                  </Box>
                  <Typography variant="caption" sx={{ color: description && requirements ? '#27272A' : '#A1A1AA' }}>
                    Mô tả công việc & Yêu cầu năng lực
                  </Typography>
                </Box>
              </Box>

              <Divider sx={{ my: 1.5 }} />

              <Button
                variant="contained"
                fullWidth
                onClick={handlePublish}
                disabled={loading}
                startIcon={loading ? <CircularProgress size={14} color="inherit" /> : undefined}
                sx={{
                  bgcolor: '#2563EB',
                  color: '#FFFFFF',
                  fontWeight: 500,
                  fontSize: '0.8125rem',
                  py: 0.85,
                  borderRadius: 1.5,
                  '&:hover': { bgcolor: '#1D4ED8' },
                }}
              >
                {loading ? 'Đang xử lý...' : (isEditMode ? 'Cập nhật tin tuyển dụng' : 'Xuất bản tin tuyển dụng')}
              </Button>
            </Card>
          </Box>
        </Grid>
      </Grid>

      {/* Error Notification */}
      <Snackbar
        open={Boolean(errorMessage)}
        autoHideDuration={4000}
        onClose={() => setErrorMessage(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setErrorMessage(null)}
          severity="error"
          sx={{
            borderRadius: 1.5,
            fontSize: '0.8125rem',
          }}
        >
          {errorMessage}
        </Alert>
      </Snackbar>

      {/* Toast Notification */}
      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={2500}
        onClose={() => setToastMessage(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setToastMessage(null)}
          severity="success"
          sx={{
            bgcolor: '#18181B',
            color: '#FFFFFF',
            borderRadius: 1.5,
            border: '1px solid #27272A',
            fontSize: '0.8125rem',
            '& .MuiAlert-icon': { color: '#16A34A' },
          }}
        >
          {toastMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}

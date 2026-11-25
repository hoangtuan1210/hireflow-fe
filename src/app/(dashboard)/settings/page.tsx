'use client';

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import dynamic from 'next/dynamic';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Card,
  CardHeader,
  CardContent,
  Typography,
  TextField,
  Button,
  Divider,
  Alert,
  CircularProgress,
  Tab,
  Tabs,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import PageHeader from '@/components/common/PageHeader';
import { organizationEmailSettingsService } from '@/services/organizationEmailSettingsService';
import type { OrganizationEmailSettings } from '@/services/organizationEmailSettingsService';
import type { EmailTemplateVariable } from '@/components/common/RichTextEditor';

const RichTextEditor = dynamic(() => import('@/components/common/RichTextEditor'), {
  ssr: false,
});

type EmailTemplates = Pick<
  OrganizationEmailSettings,
  'cvPassedTemplate' | 'interviewScheduledTemplate' | 'applicationResultTemplate'
>;

const EMPTY_TEMPLATES: EmailTemplates = {
  cvPassedTemplate: '',
  interviewScheduledTemplate: '',
  applicationResultTemplate: '',
};

const CV_PASSED_VARIABLES: EmailTemplateVariable[] = [
  { key: 'candidateName', label: 'Tên ứng viên' },
  { key: 'organizationName', label: 'Tên doanh nghiệp' },
  { key: 'jobTitle', label: 'Vị trí ứng tuyển' },
];

const INTERVIEW_VARIABLES: EmailTemplateVariable[] = [
  ...CV_PASSED_VARIABLES,
  { key: 'interviewTitle', label: 'Tên buổi phỏng vấn' },
  { key: 'startTime', label: 'Thời gian bắt đầu' },
  { key: 'endTime', label: 'Thời gian kết thúc' },
  { key: 'interviewType', label: 'Hình thức' },
  { key: 'location', label: 'Địa điểm' },
  { key: 'meetingUrl', label: 'Liên kết phòng họp' },
];

const RESULT_VARIABLES: EmailTemplateVariable[] = [
  ...CV_PASSED_VARIABLES,
  { key: 'result', label: 'Kết quả' },
  { key: 'resultMessage', label: 'Lời nhắn kết quả' },
];

export default function SettingsPage() {
  const [gmailAddress, setGmailAddress] = useState('');
  const [appPassword, setAppPassword] = useState('');
  const [emailTemplates, setEmailTemplates] = useState<EmailTemplates>(EMPTY_TEMPLATES);
  const [emailConfigured, setEmailConfigured] = useState(false);
  const [loadingEmailSettings, setLoadingEmailSettings] = useState(true);
  const [savingEmailSettings, setSavingEmailSettings] = useState(false);
  const [testingEmail, setTestingEmail] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailNotice, setEmailNotice] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    let active = true;
    organizationEmailSettingsService.get()
      .then((settings) => {
        if (!active) return;
        setEmailConfigured(settings.configured);
        setGmailAddress(settings.gmailAddress ?? '');
        setEmailTemplates({
          cvPassedTemplate: settings.cvPassedTemplate,
          interviewScheduledTemplate: settings.interviewScheduledTemplate,
          applicationResultTemplate: settings.applicationResultTemplate,
        });
      })
      .catch(() => {
        if (active) {
          setEmailError('Không thể tải cấu hình Gmail. Hãy đăng nhập bằng tài khoản Chủ sở hữu hoặc Quản trị viên.');
        }
      })
      .finally(() => {
        if (active) setLoadingEmailSettings(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSaveEmailSettings = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      setSavingEmailSettings(true);
      setEmailError(null);
      const settings = await organizationEmailSettingsService.save({
        gmailAddress,
        appPassword,
        ...emailTemplates,
      });
      setEmailConfigured(settings.configured);
      setGmailAddress(settings.gmailAddress ?? '');
      setAppPassword('');
      setEmailNotice('Đã lưu cấu hình Gmail cho tổ chức.');
    } catch (requestError: unknown) {
      setEmailError(axios.isAxiosError<{ message?: string }>(requestError)
        ? requestError.response?.data?.message ?? 'Không thể lưu cấu hình Gmail.'
        : 'Không thể lưu cấu hình Gmail.');
    } finally {
      setSavingEmailSettings(false);
    }
  };

  const updateEmailTemplate = (key: keyof EmailTemplates, value: string) => {
    setEmailTemplates((current) => ({ ...current, [key]: value }));
  };

  const handleTestEmail = async () => {
    try {
      setTestingEmail(true);
      setEmailError(null);
      await organizationEmailSettingsService.sendTestEmail();
      setEmailNotice(`Đã gửi email kiểm tra đến ${gmailAddress}.`);
    } catch (requestError: unknown) {
      setEmailError(axios.isAxiosError<{ message?: string }>(requestError)
        ? requestError.response?.data?.message ?? 'Không thể gửi email kiểm tra.'
        : 'Không thể gửi email kiểm tra.');
    } finally {
      setTestingEmail(false);
    }
  };

  return (
    <Box sx={{ pb: 3 }}>
      <PageHeader
        title="Cài đặt tổ chức"
        subtitle="Thông tin doanh nghiệp và cấu hình hệ thống"
        breadcrumbs={[
          { label: 'HireFlow', href: '/dashboard' },
          { label: 'Cài đặt' },
        ]}
      />

      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={activeTab}
          onChange={(_, value: number) => setActiveTab(value)}
          aria-label="Nhóm cài đặt tổ chức"
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab label="Doanh nghiệp" id="settings-tab-0" aria-controls="settings-panel-0" />
          <Tab label="Email ứng viên" id="settings-tab-1" aria-controls="settings-panel-1" />
          <Tab label="Gói dịch vụ" id="settings-tab-2" aria-controls="settings-panel-2" />
        </Tabs>
      </Box>

      <Box
        role="tabpanel"
        id="settings-panel-0"
        aria-labelledby="settings-tab-0"
        hidden={activeTab !== 0}
        sx={{ pt: 2 }}
      >
          <Card>
            <CardHeader
              title={<Typography variant="h6" sx={{ fontWeight: 600, fontSize: '0.9375rem', color: '#09090B' }}>Thông tin doanh nghiệp</Typography>}
              subheader="Hiển thị trên trang tuyển dụng và thư mời phỏng vấn"
              slotProps={{ subheader: { sx: { fontSize: '0.75rem', color: '#71717A' } } }}
              sx={{ p: 2, pb: 1 }}
            />
            <Divider />
            <CardContent sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField label="Tên doanh nghiệp" defaultValue="TechCorp Vietnam" fullWidth size="small" />
              <TextField label="Định danh (Slug)" defaultValue="techcorp-vietnam" fullWidth size="small" />
              <TextField label="Lĩnh vực" defaultValue="Công nghệ thông tin / Phần mềm" fullWidth size="small" />
              <TextField label="Quy mô" defaultValue="100 - 500 nhân sự" fullWidth size="small" />
              <TextField label="Website" defaultValue="https://techcorp.vn" fullWidth size="small" />
              <TextField
                label="Mô tả"
                multiline
                rows={3}
                defaultValue="TechCorp là công ty công nghệ chuyên cung cấp giải pháp chuyển đổi số và phát triển phần mềm doanh nghiệp."
                fullWidth
              />

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                <Button
                  variant="contained"
                  sx={{
                    bgcolor: '#2563EB',
                    color: '#FFFFFF',
                    fontWeight: 500,
                    borderRadius: 1.5,
                    px: 2,
                    '&:hover': { bgcolor: '#1D4ED8' },
                  }}
                >
                  Lưu thay đổi
                </Button>
              </Box>
            </CardContent>
          </Card>
      </Box>

      <Box
        role="tabpanel"
        id="settings-panel-2"
        aria-labelledby="settings-tab-2"
        hidden={activeTab !== 2}
        sx={{ pt: 2 }}
      >
          <Card sx={{ p: 2 }}>
            <Typography variant="body1" sx={{ fontWeight: 600, color: '#09090B', mb: 0.5, fontSize: '0.875rem' }}>
              Gói dịch vụ
            </Typography>
            <Typography variant="caption" sx={{ color: '#71717A', display: 'block', mb: 2 }}>
              Đang sử dụng gói <strong>Enterprise</strong> với không giới hạn vị trí tuyển dụng và đánh giá AI.
            </Typography>
            <Button
              variant="outlined"
              fullWidth
              sx={{
                color: '#18181B',
                borderColor: '#E4E4E7',
                borderRadius: 1.5,
                fontWeight: 500,
                fontSize: '0.8125rem',
                '&:hover': { bgcolor: '#F4F4F5' },
              }}
            >
              Quản lý gói & Hóa đơn
            </Button>
          </Card>
      </Box>

      <Box
        role="tabpanel"
        id="settings-panel-1"
        aria-labelledby="settings-tab-1"
        hidden={activeTab !== 1}
        sx={{ pt: 2 }}
      >
          <Card>
            <CardHeader
              title={<Typography variant="h6" sx={{ fontWeight: 600, fontSize: '0.9375rem', color: '#09090B' }}>Gmail gửi email ứng viên</Typography>}
              subheader="Email đậu CV, lịch phỏng vấn và kết quả tuyển dụng sẽ được gửi từ Gmail này."
              slotProps={{ subheader: { sx: { fontSize: '0.75rem', color: '#71717A' } } }}
              sx={{ p: 2, pb: 1 }}
            />
            <Divider />
            <CardContent>
              {loadingEmailSettings ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                  <CircularProgress size={24} />
                </Box>
              ) : (
                <Box
                  component="form"
                  onSubmit={handleSaveEmailSettings}
                  sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
                >
                  {emailError && <Alert severity="error">{emailError}</Alert>}
                  {emailConfigured && (
                    <Alert severity="success">
                      Gmail đã được cấu hình: {gmailAddress}. App Password đã lưu sẽ không hiển thị lại.
                    </Alert>
                  )}
                  <TextField
                    label="Gmail doanh nghiệp"
                    type="email"
                    value={gmailAddress}
                    onChange={(event) => setGmailAddress(event.target.value)}
                    required
                    fullWidth
                    size="small"
                    autoComplete="email"
                  />
                  <TextField
                    label="Google App Password"
                    type="password"
                    value={appPassword}
                    onChange={(event) => setAppPassword(event.target.value)}
                    required={!emailConfigured}
                    fullWidth
                    size="small"
                    autoComplete="new-password"
                    helperText={emailConfigured
                      ? 'Để trống để giữ App Password hiện tại. Nhập mật khẩu mới nếu cần thay đổi.'
                      : 'Nhập App Password 16 ký tự từ Google; mật khẩu được mã hóa trước khi lưu.'}
                  />
                  <Divider />
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#18181B' }}>
                    Nội dung email tự động
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#71717A', mt: -1.5 }}>
                    Tùy chỉnh định dạng và câu chữ. Chọn biến để chèn tên ứng viên, vị trí hoặc thông tin lịch vào nội dung.
                  </Typography>
                  <Accordion defaultExpanded disableGutters elevation={0} sx={{ border: '1px solid #E4E4E7', borderRadius: '8px !important', '&:before': { display: 'none' } }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>Ứng viên vượt qua vòng CV</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <RichTextEditor
                        value={emailTemplates.cvPassedTemplate}
                        onChange={(value) => updateEmailTemplate('cvPassedTemplate', value)}
                        variables={CV_PASSED_VARIABLES}
                      />
                    </AccordionDetails>
                  </Accordion>
                  <Accordion disableGutters elevation={0} sx={{ border: '1px solid #E4E4E7', borderRadius: '8px !important', '&:before': { display: 'none' } }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>Thư mời phỏng vấn</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <RichTextEditor
                        value={emailTemplates.interviewScheduledTemplate}
                        onChange={(value) => updateEmailTemplate('interviewScheduledTemplate', value)}
                        variables={INTERVIEW_VARIABLES}
                      />
                    </AccordionDetails>
                  </Accordion>
                  <Accordion disableGutters elevation={0} sx={{ border: '1px solid #E4E4E7', borderRadius: '8px !important', '&:before': { display: 'none' } }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>Kết quả tuyển dụng</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <RichTextEditor
                        value={emailTemplates.applicationResultTemplate}
                        onChange={(value) => updateEmailTemplate('applicationResultTemplate', value)}
                        variables={RESULT_VARIABLES}
                      />
                    </AccordionDetails>
                  </Accordion>
                  <Typography variant="caption" sx={{ color: '#71717A' }}>
                    Chỉ Chủ sở hữu hoặc Quản trị viên tổ chức được cấu hình. Hệ thống sẽ gửi email kiểm tra tới chính địa chỉ Gmail này.
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, flexWrap: 'wrap' }}>
                    <Button
                      type="button"
                      variant="outlined"
                      onClick={() => void handleTestEmail()}
                      disabled={!emailConfigured || testingEmail || savingEmailSettings}
                      sx={{ borderColor: '#E4E4E7', color: '#18181B' }}
                    >
                      {testingEmail ? 'Đang kiểm tra...' : 'Kiểm tra kết nối'}
                    </Button>
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={savingEmailSettings || !gmailAddress || (!emailConfigured && !appPassword)}
                      sx={{ bgcolor: '#2563EB', '&:hover': { bgcolor: '#1D4ED8' } }}
                    >
                      {savingEmailSettings ? 'Đang lưu...' : 'Lưu cấu hình Gmail'}
                    </Button>
                  </Box>
                </Box>
              )}
            </CardContent>
          </Card>
      </Box>

      {emailNotice && (
        <Alert
          severity="success"
          onClose={() => setEmailNotice(null)}
          sx={{ position: 'fixed', right: 24, bottom: 24, zIndex: 1400 }}
        >
          {emailNotice}
        </Alert>
      )}
    </Box>
  );
}

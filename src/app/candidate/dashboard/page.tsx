'use client';

import { useEffect, useMemo, useState } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import {
  Alert,
  Avatar,
  Box,
  Button,
  ButtonBase,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  IconButton,
  Paper,
  Snackbar,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import {
  ArrowRight,
  Bell,
  Bookmark,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Check,
  MapPin,
  Trash2,
} from 'lucide-react';
import StatusChip from '@/components/common/StatusChip';
import CandidateSiteLayout from '@/components/candidate/CandidateSiteLayout';
import {
  authService,
  clearAuthSession,
  isCandidateAccount,
  saveAuthUser,
  type AuthUser,
} from '@/services/authService';
import {
  candidatePortalService,
  type CandidateNotification,
  type CandidatePortalApplication,
  type SavedJob,
} from '@/services/candidatePortalService';

type DashboardTab = 'applications' | 'saved' | 'notifications';

const getInitialDashboardTab = (): DashboardTab => {
  if (typeof window === 'undefined') return 'applications';
  const tab = new URLSearchParams(window.location.search).get('tab');
  return tab === 'saved' || tab === 'notifications' ? tab : 'applications';
};

const EMPLOYMENT_TYPE_LABEL: Record<string, string> = {
  FULL_TIME: 'Toàn thời gian',
  PART_TIME: 'Bán thời gian',
  CONTRACT: 'Hợp đồng',
  INTERNSHIP: 'Thực tập',
};

const formatSalary = (job: SavedJob) => {
  if (!job.salaryMin && !job.salaryMax) return 'Thỏa thuận';
  const format = (value: number) => job.currency === 'VND'
    ? `${(value / 1_000_000).toLocaleString('vi-VN', { maximumFractionDigits: 0 })} triệu`
    : `${value.toLocaleString('vi-VN')} ${job.currency ?? ''}`;
  if (job.salaryMin && job.salaryMax) return `${format(job.salaryMin)} – ${format(job.salaryMax)}`;
  if (job.salaryMin) return `Từ ${format(job.salaryMin)}`;
  return `Đến ${format(job.salaryMax!)}`;
};

const formatDate = (date: string) => new Date(date).toLocaleDateString('vi-VN');

export default function CandidateDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [applications, setApplications] = useState<CandidatePortalApplication[]>([]);
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
  const [notifications, setNotifications] = useState<CandidateNotification[]>([]);
  const [activeTab, setActiveTab] = useState<DashboardTab>(getInitialDashboardTab);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
      if (!token) {
        router.replace('/candidate/login');
        return;
      }

      try {
        const currentUser = await authService.getCurrentUser();
        if (!active) return;
        if (!isCandidateAccount(currentUser.role)) {
          clearAuthSession();
          router.replace('/candidate/login');
          return;
        }

        saveAuthUser(currentUser);
        setUser(currentUser);
        const [applicationList, savedJobList, notificationList] = await Promise.all([
          candidatePortalService.getApplications(),
          candidatePortalService.getSavedJobs(),
          candidatePortalService.getNotifications(),
        ]);
        if (!active) return;
        setApplications(applicationList);
        setSavedJobs(savedJobList);
        setNotifications(notificationList);
        setError(null);
      } catch (requestError: unknown) {
        if (!active) return;
        if (axios.isAxiosError(requestError) && requestError.response?.status === 401) {
          clearAuthSession();
          router.replace('/candidate/login');
          return;
        }
        setError(axios.isAxiosError<{ message?: string }>(requestError)
          ? requestError.response?.data?.message ?? 'Không thể tải dữ liệu tài khoản. Vui lòng thử lại.'
          : 'Không thể tải dữ liệu tài khoản. Vui lòng thử lại.');
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadDashboard();
    return () => {
      active = false;
    };
  }, [retry, router]);

  const unreadCount = useMemo(
    () => notifications.filter((notification) => !notification.read).length,
    [notifications]
  );

  const handleRemoveSavedJob = async (jobId: string) => {
    setBusyId(jobId);
    setError(null);
    try {
      await candidatePortalService.removeSavedJob(jobId);
      setSavedJobs((current) => current.filter((job) => job.id !== jobId));
      setToast('Đã bỏ lưu việc làm.');
    } catch {
      setError('Không thể bỏ lưu việc làm. Vui lòng thử lại.');
    } finally {
      setBusyId(null);
    }
  };

  const handleReadNotification = async (notificationId: string) => {
    setBusyId(notificationId);
    setError(null);
    try {
      const updated = await candidatePortalService.markNotificationAsRead(notificationId);
      setNotifications((current) => current.map((notification) =>
        notification.id === notificationId ? updated : notification
      ));
    } catch {
      setError('Không thể cập nhật thông báo. Vui lòng thử lại.');
    } finally {
      setBusyId(null);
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
      <Box sx={{ bgcolor: '#F8FAFC', color: '#1E293B' }}>
      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
        <Box sx={{ mb: 3.5, display: 'flex', alignItems: { sm: 'center' }, justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
          <Box>
            <Typography component="h1" sx={{ fontSize: { xs: '1.65rem', sm: '2.1rem' }, fontWeight: 800, letterSpacing: '-0.045em', color: '#172554' }}>
              Xin chào, {user?.fullName}
            </Typography>
            <Typography sx={{ mt: 0.75, color: '#64748B' }}>{user?.email}</Typography>
          </Box>
          <Button component={NextLink} href="/careers/jobs" variant="contained" endIcon={<ArrowRight size={16} />} sx={{ bgcolor: '#2563EB', borderRadius: 2, fontWeight: 700, textTransform: 'none', '&:hover': { bgcolor: '#1D4ED8' } }}>
            Khám phá việc làm
          </Button>
        </Box>

        {error && (
          <Alert
            severity="error"
            action={<Button color="inherit" size="small" onClick={() => { setLoading(true); setRetry((count) => count + 1); }}>Thử lại</Button>}
            sx={{ mb: 2.5, borderRadius: 2 }}
          >
            {error}
          </Alert>
        )}

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 1.5, mb: 3 }}>
          {[
            { label: 'Hồ sơ đã nộp', count: applications.length, icon: <BriefcaseBusiness size={18} />, tab: 'applications' as const },
            { label: 'Việc làm đã lưu', count: savedJobs.length, icon: <Bookmark size={18} />, tab: 'saved' as const },
            { label: 'Thông báo chưa đọc', count: unreadCount, icon: <Bell size={18} />, tab: 'notifications' as const },
          ].map((item) => (
            <ButtonBase
              key={item.label}
              onClick={() => setActiveTab(item.tab)}
              aria-label={`Xem ${item.label.toLocaleLowerCase('vi')}: ${item.count}`}
              sx={{ width: '100%', borderRadius: 2.5, textAlign: 'left' }}
            >
              <Paper
                elevation={0}
                sx={{
                  width: '100%',
                  p: 2,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  border: '1px solid #E2E8F0',
                  borderRadius: 2.5,
                  transition: 'border-color .18s ease, box-shadow .18s ease, transform .18s ease',
                  '&:hover': { borderColor: '#93C5FD', boxShadow: '0 8px 20px rgba(37,99,235,0.08)', transform: 'translateY(-1px)' },
                }}
              >
                <Avatar sx={{ width: 40, height: 40, bgcolor: '#DBEAFE', color: '#1D4ED8' }}>{item.icon}</Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.15, color: '#172554' }}>{item.count}</Typography>
                  <Typography variant="body2" sx={{ color: '#64748B' }}>{item.label}</Typography>
                </Box>
              </Paper>
            </ButtonBase>
          ))}
        </Box>

        <Paper elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: 2.5, overflow: 'hidden' }}>
          <Tabs
            value={activeTab}
            onChange={(_, value: DashboardTab) => setActiveTab(value)}
            variant="scrollable"
            sx={{ px: { xs: 1, sm: 2 }, borderBottom: '1px solid #E2E8F0', '& .MuiTab-root': { textTransform: 'none', fontWeight: 650, minHeight: 58 }, '& .Mui-selected': { color: '#1D4ED8' }, '& .MuiTabs-indicator': { bgcolor: '#2563EB' } }}
          >
            <Tab value="applications" label={`Hồ sơ ứng tuyển (${applications.length})`} />
            <Tab value="saved" label={`Việc làm đã lưu (${savedJobs.length})`} />
            <Tab value="notifications" label={`Thông báo (${unreadCount})`} />
          </Tabs>

          <Box sx={{ p: { xs: 1.5, sm: 2.5 } }}>
            {activeTab === 'applications' && (
              applications.length ? (
                <Box sx={{ display: 'grid', gap: 1.5 }}>
                  {applications.map((application) => (
                    <Card key={application.id} elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: 2 }}>
                      <CardContent sx={{ p: { xs: 1.75, sm: 2.25 }, '&:last-child': { pb: { xs: 1.75, sm: 2.25 } } }}>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1.5, flexWrap: 'wrap' }}>
                          <Box>
                            <Typography sx={{ fontWeight: 750, color: '#172554' }}>{application.jobTitle}</Typography>
                            <Box sx={{ mt: 0.65, display: 'flex', alignItems: 'center', gap: 0.75, color: '#64748B' }}>
                              <Building2 size={15} />
                              <Typography variant="body2">{application.organizationName}</Typography>
                            </Box>
                          </Box>
                          <StatusChip status={application.status} />
                        </Box>
                        <Divider sx={{ my: 1.5, borderColor: '#E2E8F0' }} />
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: '#94A3B8' }}>
                          <CalendarDays size={14} />
                          <Typography variant="caption">Ứng tuyển ngày {formatDate(application.appliedAt)}</Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  ))}
                </Box>
              ) : (
                <EmptyState
                  title="Bạn chưa nộp hồ sơ nào"
                  description="Khi bạn ứng tuyển, trạng thái hồ sơ sẽ được cập nhật tại đây."
                  link="/careers/jobs"
                  buttonLabel="Tìm việc phù hợp"
                />
              )
            )}

            {activeTab === 'saved' && (
              savedJobs.length ? (
                <Box sx={{ display: 'grid', gap: 1.5 }}>
                  {savedJobs.map((job) => (
                    <Card key={job.id} elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: 2 }}>
                      <CardContent sx={{ p: { xs: 1.75, sm: 2.25 }, '&:last-child': { pb: { xs: 1.75, sm: 2.25 } } }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1.5 }}>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography sx={{ fontWeight: 750, color: '#172554' }}>{job.title}</Typography>
                            <Typography variant="body2" sx={{ mt: 0.5, color: '#64748B' }}>{job.organizationName}</Typography>
                          </Box>
                          <IconButton
                            aria-label={`Bỏ lưu ${job.title}`}
                            disabled={busyId === job.id}
                            onClick={() => handleRemoveSavedJob(job.id)}
                            sx={{ color: '#94A3B8' }}
                          >
                            {busyId === job.id ? <CircularProgress size={18} /> : <Trash2 size={17} />}
                          </IconButton>
                        </Box>
                        <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 1.25, flexWrap: 'wrap', color: '#64748B' }}>
                          {job.location && <Chip icon={<MapPin size={13} />} label={job.location} size="small" sx={{ bgcolor: '#EFF6FF', color: '#475569' }} />}
                          {job.employmentType && <Chip label={EMPLOYMENT_TYPE_LABEL[job.employmentType] ?? job.employmentType} size="small" sx={{ bgcolor: '#EFF6FF', color: '#475569' }} />}
                          <Typography variant="body2" sx={{ color: '#1D4ED8', fontWeight: 700 }}>{formatSalary(job)}</Typography>
                        </Box>
                        <Box sx={{ mt: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                          <Typography variant="caption" sx={{ color: '#94A3B8' }}>Đã lưu {formatDate(job.savedAt)}</Typography>
                          <Button component={NextLink} href={`/careers/jobs?keyword=${encodeURIComponent(job.title)}`} endIcon={<ArrowRight size={14} />} sx={{ color: '#1D4ED8', textTransform: 'none' }}>
                            Xem việc làm
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  ))}
                </Box>
              ) : (
                <EmptyState
                  title="Chưa có việc làm đã lưu"
                  description="Lưu những vị trí bạn quan tâm để xem lại sau."
                  link="/careers/jobs"
                  buttonLabel="Khám phá việc làm"
                />
              )
            )}

            {activeTab === 'notifications' && (
              notifications.length ? (
                <Box sx={{ display: 'grid', gap: 1 }}>
                  {notifications.map((notification) => (
                    <Box
                      key={notification.id}
                      sx={{ p: 2, display: 'flex', alignItems: 'flex-start', gap: 1.5, borderRadius: 2, bgcolor: notification.read ? '#FFFFFF' : '#EFF6FF' }}
                    >
                      <Avatar sx={{ width: 36, height: 36, bgcolor: notification.read ? '#F0F4F1' : '#DBEAFE', color: '#1D4ED8' }}>
                        {notification.read ? <Check size={17} /> : <Bell size={17} />}
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontWeight: notification.read ? 600 : 750, color: '#1E3A8A' }}>{notification.title}</Typography>
                        {notification.content && <Typography variant="body2" sx={{ mt: 0.4, color: '#64748B' }}>{notification.content}</Typography>}
                        <Typography variant="caption" sx={{ display: 'block', mt: 0.75, color: '#94A3B8' }}>{formatDate(notification.createdAt)}</Typography>
                      </Box>
                      {!notification.read && (
                        <Button
                          size="small"
                          disabled={busyId === notification.id}
                          onClick={() => handleReadNotification(notification.id)}
                          sx={{ color: '#1D4ED8', textTransform: 'none', whiteSpace: 'nowrap' }}
                        >
                          Đã đọc
                        </Button>
                      )}
                    </Box>
                  ))}
                </Box>
              ) : (
                <EmptyState
                  title="Chưa có thông báo"
                  description="Thông báo sẽ xuất hiện khi nhà tuyển dụng cập nhật hồ sơ của bạn."
                  link="/careers/jobs"
                  buttonLabel="Tìm việc"
                />
              )
            )}
          </Box>
        </Paper>
      </Container>

      <Snackbar open={Boolean(toast)} autoHideDuration={3500} onClose={() => setToast(null)} message={toast} />
      </Box>
    </CandidateSiteLayout>
  );
}

function EmptyState({
  title,
  description,
  link,
  buttonLabel,
}: {
  title: string;
  description: string;
  link: string;
  buttonLabel: string;
}) {
  return (
    <Box sx={{ py: 6, px: 2, textAlign: 'center' }}>
      <Bookmark size={28} color="#64748B" />
      <Typography sx={{ mt: 1.25, fontWeight: 750, color: '#1E3A8A' }}>{title}</Typography>
      <Typography variant="body2" sx={{ mt: 0.5, color: '#64748B' }}>{description}</Typography>
      <Button component={NextLink} href={link} sx={{ mt: 1.5, color: '#1D4ED8', textTransform: 'none' }}>{buttonLabel}</Button>
    </Box>
  );
}

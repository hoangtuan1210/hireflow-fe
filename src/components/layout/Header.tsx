'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  AppBar,
  Toolbar,
  IconButton,
  Box,
  Badge,
  ClickAwayListener,
  Menu,
  MenuItem,
  ListItemButton,
  Paper,
  Popper,
  Typography,
  Avatar,
  Divider,
  Button,
  ListItemIcon,
  CircularProgress,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Bell,
  Plus,
  User,
  Settings,
  LogOut,
  Briefcase,
  UserRound,
  Moon,
  Sun,
} from 'lucide-react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import SearchInput from '@/components/common/SearchInput';
import { clearAuthSession } from '@/services/authService';
import { useAuthUser } from '@/hooks/useAuthUser';
import { candidateService } from '@/services/candidateService';
import { interviewService } from '@/services/interviewService';
import type { CandidateApiResponse } from '@/services/candidateService';
import { jobService } from '@/services/jobService';
import type { JobApiResponse } from '@/services/jobService';
import { useThemeMode } from '@/providers/ThemeModeContext';

interface HeaderSearchData {
  candidates: CandidateApiResponse[];
  jobs: JobApiResponse[];
}

interface HeaderSearchResult {
  id: string;
  type: 'candidate' | 'job';
  title: string;
  subtitle: string;
  href: string;
}

interface RecentApplicationNotification {
  id: string;
  candidateName: string;
  jobTitle: string;
  appliedAt: string;
}

interface UpcomingInterviewNotification {
  id: string;
  candidateName: string;
  jobTitle: string;
  title: string;
  startTime: string;
}

const formatNotificationTime = (value: string): string => new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'short',
  timeStyle: 'short',
}).format(new Date(value));

interface HeaderProps {
  onToggleMobileSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleMobileSidebar }) => {
  const router = useRouter();
  const { mode, toggleMode } = useThemeMode();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchData, setSearchData] = useState<HeaderSearchData | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [activeSearchIndex, setActiveSearchIndex] = useState(-1);
  const searchRequestRef = useRef<Promise<HeaderSearchData> | null>(null);
  const [searchAnchorEl, setSearchAnchorEl] = useState<HTMLElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [searchRetry, setSearchRetry] = useState(0);
  const [anchorElUser, setAnchorElUser] = useState<null | HTMLElement>(null);
  const [anchorElNotif, setAnchorElNotif] = useState<null | HTMLElement>(null);
  const [recentApplications, setRecentApplications] = useState<RecentApplicationNotification[]>([]);
  const [upcomingInterviews, setUpcomingInterviews] = useState<UpcomingInterviewNotification[]>([]);
  const [loadingNotifications, setLoadingNotifications] = useState(true);
  const [notificationError, setNotificationError] = useState<string | null>(null);
  const [notificationReload, setNotificationReload] = useState(0);
  const user = useAuthUser();

  const searchResults = useMemo<HeaderSearchResult[]>(() => {
    const query = searchTerm.trim().toLocaleLowerCase();
    if (query.length < 2 || !searchData) return [];

    const candidateResults = searchData.candidates
      .filter((candidate) => {
        const matchingApplication = candidate.applications.some((application) =>
          application.jobTitle.toLocaleLowerCase().includes(query),
        );
        return candidate.fullName.toLocaleLowerCase().includes(query)
          || candidate.email.toLocaleLowerCase().includes(query)
          || matchingApplication;
      })
      .slice(0, 5)
      .map((candidate) => {
        const relatedJob = candidate.applications.find((application) =>
          application.jobTitle.toLocaleLowerCase().includes(query),
        )?.jobTitle ?? candidate.applications[0]?.jobTitle;
        return {
          id: candidate.id,
          type: 'candidate' as const,
          title: candidate.fullName,
          subtitle: relatedJob ? `${candidate.email} • ${relatedJob}` : candidate.email,
          href: `/candidates?search=${encodeURIComponent(candidate.fullName)}`,
        };
      });

    const jobResults = searchData.jobs
      .filter((job) =>
        job.title.toLocaleLowerCase().includes(query)
        || (job.location ?? '').toLocaleLowerCase().includes(query)
      )
      .slice(0, 5)
      .map((job) => ({
        id: job.id,
        type: 'job' as const,
        title: job.title,
        subtitle: [
          job.location,
          {
            PUBLISHED: 'Đang mở',
            DRAFT: 'Bản nháp',
            CLOSED: 'Đã đóng',
            ARCHIVED: 'Đã lưu trữ',
          }[job.status],
        ]
          .filter(Boolean)
          .join(' • '),
        href: `/jobs/${job.id}`,
      }));

    return [...candidateResults, ...jobResults];
  }, [searchData, searchTerm]);

  const handleOpenUserMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElUser(event.currentTarget);
  };
  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleLogout = () => {
    clearAuthSession();
    router.replace('/login');
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setSearchOpen(true);
    setSearchError(null);
    if (value.trim().length >= 2 && !searchData) setSearchLoading(true);
    setActiveSearchIndex(-1);
  };

  const handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' && searchResults.length > 0) {
      event.preventDefault();
      setActiveSearchIndex((current) => (current + 1) % searchResults.length);
    } else if (event.key === 'ArrowUp' && searchResults.length > 0) {
      event.preventDefault();
      setActiveSearchIndex((current) => (current <= 0 ? searchResults.length - 1 : current - 1));
    } else if (event.key === 'Escape') {
      setSearchOpen(false);
    } else if (event.key === 'Enter' && searchResults.length > 0) {
      event.preventDefault();
      const selectedResult = searchResults[activeSearchIndex] ?? searchResults[0];
      setSearchOpen(false);
      router.push(selectedResult.href);
    }
  };

  const handleSelectSearchResult = (result: HeaderSearchResult) => {
    setSearchOpen(false);
    router.push(result.href);
  };

  useEffect(() => {
    const query = searchTerm.trim();
    if (!searchOpen || query.length < 2 || searchData) return undefined;
    let active = true;
    const timeout = window.setTimeout(() => {
      setSearchLoading(true);
      setSearchError(null);
      if (!searchRequestRef.current) {
        searchRequestRef.current = Promise.all([candidateService.getCandidates(), jobService.getJobs()])
          .then(([candidates, jobResponse]) => ({ candidates, jobs: jobResponse.data }));
      }
      const request = searchRequestRef.current;
      request
        .then((data) => {
          if (active) setSearchData(data);
        })
        .catch((error: unknown) => {
          if (searchRequestRef.current === request) searchRequestRef.current = null;
          console.error('Lỗi khi tìm kiếm trên header:', error);
          if (active) setSearchError('Không thể tải kết quả tìm kiếm. Vui lòng thử lại.');
        })
        .finally(() => {
          if (active) setSearchLoading(false);
        });
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [searchData, searchOpen, searchRetry, searchTerm]);

  useEffect(() => {
    const handleSearchShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleSearchShortcut);
    return () => window.removeEventListener('keydown', handleSearchShortcut);
  }, []);

  const handleOpenNotifMenu = (event: React.MouseEvent<HTMLElement>) => {
    if (anchorElNotif) {
      handleCloseNotifMenu();
      return;
    }
    setLoadingNotifications(true);
    setNotificationError(null);
    setNotificationReload((current) => current + 1);
    setAnchorElNotif(event.currentTarget);
  };
  const handleCloseNotifMenu = () => {
    setAnchorElNotif(null);
  };
  const handleRetryNotifications = () => {
    setLoadingNotifications(true);
    setNotificationError(null);
    setNotificationReload((current) => current + 1);
  };

  useEffect(() => {
    let active = true;

    Promise.all([candidateService.getCandidates(), interviewService.getInterviews()])
      .then(([candidates, interviews]) => {
        if (!active) return;
        const now = Date.now();
        const recentCutoff = now - 7 * 24 * 60 * 60 * 1000;
        const recentItems = candidates.flatMap((candidate) =>
          candidate.applications
            .filter((application) => {
              const appliedAt = Date.parse(application.appliedAt);
              return Number.isFinite(appliedAt) && appliedAt >= recentCutoff && appliedAt <= now;
            })
            .map((application) => ({
              id: application.id,
              candidateName: candidate.fullName,
              jobTitle: application.jobTitle,
              appliedAt: application.appliedAt,
            })),
        )
          .sort((first, second) => Date.parse(second.appliedAt) - Date.parse(first.appliedAt))
          .slice(0, 5);
        const upcomingItems = interviews
          .filter((interview) => {
            const startTime = Date.parse(interview.startTime);
            return interview.status === 'SCHEDULED'
              && Number.isFinite(startTime)
              && startTime >= now
              && startTime <= now + 7 * 24 * 60 * 60 * 1000;
          })
          .sort((first, second) => Date.parse(first.startTime) - Date.parse(second.startTime))
          .slice(0, 5)
          .map((interview) => ({
            id: interview.id,
            candidateName: interview.candidateName,
            jobTitle: interview.jobTitle,
            title: interview.title,
            startTime: interview.startTime,
          }));

        setRecentApplications(recentItems);
        setUpcomingInterviews(upcomingItems);
      })
      .catch((error: unknown) => {
        console.error('Lỗi khi tải thông báo trên header:', error);
        if (active) setNotificationError('Không thể tải thông báo. Vui lòng thử lại.');
      })
      .finally(() => {
        if (active) setLoadingNotifications(false);
      });

    return () => {
      active = false;
    };
  }, [notificationReload]);

  const notificationCount = recentApplications.length + upcomingInterviews.length;

  return (
    <AppBar
      position="sticky"
      color="inherit"
      elevation={0}
      sx={{
        bgcolor: '#FFFFFF',
        borderRadius: 0,
        borderBottom: '1px solid #E4E4E7',
        zIndex: (theme) => theme.zIndex.drawer - 1,
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, md: 3 }, height: 56, minHeight: 56 }}>
        {/* Left Section: Mobile toggle & Search */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={onToggleMobileSidebar}
            sx={{ display: { md: 'none' }, color: '#71717A', p: 0.75 }}
          >
            <MenuIcon size={18} />
          </IconButton>

          <ClickAwayListener onClickAway={() => setSearchOpen(false)}>
            <Box ref={setSearchAnchorEl} sx={{ position: 'relative' }}>
              <SearchInput
                value={searchTerm}
                onChange={handleSearchChange}
                onFocus={() => setSearchOpen(true)}
                onKeyDown={handleSearchKeyDown}
                inputRef={searchInputRef}
                placeholder="Tìm ứng viên, tin tuyển..."
                width={{ xs: 160, sm: 220, md: 280 }}
              />
              <Popper
                open={searchOpen && searchTerm.trim().length >= 2}
                anchorEl={searchAnchorEl}
                placement="bottom-start"
                sx={{ zIndex: (theme) => theme.zIndex.modal }}
              >
                <Paper
                  elevation={0}
                  sx={{
                    mt: 0.75,
                    width: { xs: 300, sm: 380 },
                    maxWidth: 'calc(100vw - 32px)',
                    maxHeight: 'min(440px, calc(100vh - 100px))',
                    overflowY: 'auto',
                    border: '1px solid #E4E4E7',
                    borderRadius: 2,
                    boxShadow: '0 8px 24px rgba(24, 24, 27, 0.12)',
                  }}
                >
                  {searchLoading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                      <CircularProgress size={22} />
                    </Box>
                  ) : searchError ? (
                    <Alert
                      severity="error"
                      action={(
                        <Button
                          color="inherit"
                          size="small"
                          onClick={() => {
                            setSearchError(null);
                            setSearchRetry((current) => current + 1);
                          }}
                        >
                          Thử lại
                        </Button>
                      )}
                      sx={{ m: 1.25 }}
                    >
                      {searchError}
                    </Alert>
                  ) : searchResults.length === 0 ? (
                    <Typography variant="body2" sx={{ px: 2, py: 2.5, color: '#71717A', textAlign: 'center' }}>
                      Không tìm thấy ứng viên hoặc tin tuyển dụng phù hợp.
                    </Typography>
                  ) : (
                    <>
                      {searchResults.some((result) => result.type === 'candidate') && (
                        <>
                          <Typography
                            variant="caption"
                            sx={{ display: 'block', px: 2, pt: 1.25, pb: 0.5, color: '#71717A', fontWeight: 600 }}
                          >
                            ỨNG VIÊN
                          </Typography>
                          {searchResults.filter((result) => result.type === 'candidate').map((result) => {
                            const index = searchResults.indexOf(result);
                            return (
                              <ListItemButton
                                key={`candidate-${result.id}`}
                                selected={activeSearchIndex === index}
                                onMouseEnter={() => setActiveSearchIndex(index)}
                                onClick={() => handleSelectSearchResult(result)}
                                sx={{ py: 1, px: 2 }}
                              >
                                <ListItemIcon sx={{ minWidth: 32, color: '#71717A' }}>
                                  <UserRound size={16} />
                                </ListItemIcon>
                                <Box sx={{ minWidth: 0 }}>
                                  <Typography variant="body2" noWrap sx={{ fontWeight: 500, color: '#18181B' }}>
                                    {result.title}
                                  </Typography>
                                  <Typography variant="caption" noWrap sx={{ display: 'block', color: '#71717A' }}>
                                    {result.subtitle}
                                  </Typography>
                                </Box>
                              </ListItemButton>
                            );
                          })}
                        </>
                      )}
                      {searchResults.some((result) => result.type === 'job') && (
                        <>
                          <Divider />
                          <Typography
                            variant="caption"
                            sx={{ display: 'block', px: 2, pt: 1.25, pb: 0.5, color: '#71717A', fontWeight: 600 }}
                          >
                            TIN TUYỂN DỤNG
                          </Typography>
                          {searchResults.filter((result) => result.type === 'job').map((result) => {
                            const index = searchResults.indexOf(result);
                            return (
                              <ListItemButton
                                key={`job-${result.id}`}
                                selected={activeSearchIndex === index}
                                onMouseEnter={() => setActiveSearchIndex(index)}
                                onClick={() => handleSelectSearchResult(result)}
                                sx={{ py: 1, px: 2 }}
                              >
                                <ListItemIcon sx={{ minWidth: 32, color: '#71717A' }}>
                                  <Briefcase size={16} />
                                </ListItemIcon>
                                <Box sx={{ minWidth: 0 }}>
                                  <Typography variant="body2" noWrap sx={{ fontWeight: 500, color: '#18181B' }}>
                                    {result.title}
                                  </Typography>
                                  <Typography variant="caption" noWrap sx={{ display: 'block', color: '#71717A' }}>
                                    {result.subtitle}
                                  </Typography>
                                </Box>
                              </ListItemButton>
                            );
                          })}
                        </>
                      )}
                    </>
                  )}
                  {!searchLoading && !searchError && (
                    <Box sx={{ px: 2, py: 1, borderTop: '1px solid #F4F4F5' }}>
                      <Typography variant="caption" sx={{ color: '#A1A1AA' }}>
                        Nhấn ↑ ↓ để chọn, Enter để mở
                      </Typography>
                    </Box>
                  )}
                </Paper>
              </Popper>
            </Box>
          </ClickAwayListener>
        </Box>

        {/* Right Section: Actions */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Button
            component={NextLink}
            href="/jobs/create"
            variant="contained"
            size="small"
            startIcon={<Plus size={14} />}
            sx={{
              display: { xs: 'none', sm: 'inline-flex' },
              bgcolor: '#2563EB',
              color: '#FFFFFF',
              borderRadius: 1.5,
              px: 1.5,
              py: 0.6,
              fontSize: '0.8125rem',
              fontWeight: 500,
              '&:hover': { bgcolor: '#1D4ED8' },
            }}
          >
            Đăng tin
          </Button>

          <IconButton
            onClick={toggleMode}
            size="small"
            aria-label={mode === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
            aria-pressed={mode === 'dark'}
            title={mode === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}
            sx={{
              color: '#71717A',
              border: '1px solid #E4E4E7',
              borderRadius: 1.5,
              p: 0.75,
              '&:hover': { bgcolor: '#F4F4F5' },
            }}
          >
            {mode === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </IconButton>

          {/* Notifications */}
          <IconButton
            onClick={handleOpenNotifMenu}
            size="small"
            aria-label={`Thông báo (${notificationCount})`}
            aria-controls={anchorElNotif ? 'header-notification-menu' : undefined}
            aria-haspopup="menu"
            aria-expanded={Boolean(anchorElNotif) ? 'true' : undefined}
            sx={{
              color: '#71717A',
              border: '1px solid #E4E4E7',
              borderRadius: 1.5,
              p: 0.75,
              '&:hover': { bgcolor: '#F4F4F5' },
            }}
          >
            <Badge
              badgeContent={notificationCount}
              color="error"
              max={9}
              sx={{ '& .MuiBadge-badge': { fontSize: '0.625rem', minWidth: 16, height: 16 } }}
            >
              <Bell size={15} />
            </Badge>
          </IconButton>

          <Menu
            id="header-notification-menu"
            anchorEl={anchorElNotif}
            open={Boolean(anchorElNotif)}
            onClose={handleCloseNotifMenu}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            slotProps={{
              paper: {
                sx: {
                  width: { xs: 'calc(100vw - 32px)', sm: 360 },
                  maxWidth: 360,
                  maxHeight: 'min(560px, calc(100vh - 80px))',
                  mt: 1,
                  borderRadius: 2,
                  boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
                  border: '1px solid #E4E4E7',
                  overflowY: 'auto',
                },
              },
            }}
          >
            <Box sx={{ px: 2, py: 1.25, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#09090B' }}>
                Thông báo
              </Typography>
              <Typography variant="caption" sx={{ color: '#71717A' }}>
                {notificationCount} mục
              </Typography>
            </Box>
            <Divider />
            {loadingNotifications ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress size={22} />
              </Box>
            ) : notificationError ? (
              <Alert
                severity="error"
                action={<Button color="inherit" size="small" onClick={handleRetryNotifications}>Thử lại</Button>}
                sx={{ m: 1.5 }}
              >
                {notificationError}
              </Alert>
            ) : notificationCount === 0 ? (
              <Box sx={{ px: 2, py: 4, textAlign: 'center' }}>
                <Typography variant="body2" sx={{ color: '#52525B', mb: 0.5 }}>
                  Bạn đã cập nhật đến hiện tại
                </Typography>
                <Typography variant="caption" sx={{ color: '#71717A' }}>
                  Hồ sơ mới và lịch phỏng vấn sắp tới sẽ hiển thị tại đây.
                </Typography>
              </Box>
            ) : (
              <>
                {recentApplications.length > 0 && (
                  <>
                    <Box sx={{ px: 2, pt: 1.25, pb: 0.5 }}>
                      <Typography variant="caption" sx={{ fontWeight: 600, color: '#71717A' }}>
                        HỒ SƠ MỚI • 7 NGÀY
                      </Typography>
                    </Box>
                    {recentApplications.map((item) => (
                      <MenuItem
                        key={`application-${item.id}`}
                        component={NextLink}
                        href="/applications"
                        onClick={handleCloseNotifMenu}
                        sx={{ alignItems: 'flex-start', whiteSpace: 'normal', py: 1.1 }}
                      >
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.8125rem', color: '#18181B' }}>
                            {item.candidateName} đã ứng tuyển
                          </Typography>
                          <Typography variant="caption" sx={{ display: 'block', color: '#71717A' }}>
                            {item.jobTitle} • {formatNotificationTime(item.appliedAt)}
                          </Typography>
                        </Box>
                      </MenuItem>
                    ))}
                  </>
                )}
                {upcomingInterviews.length > 0 && (
                  <>
                    {recentApplications.length > 0 && <Divider sx={{ mt: 0.5 }} />}
                    <Box sx={{ px: 2, pt: 1.25, pb: 0.5 }}>
                      <Typography variant="caption" sx={{ fontWeight: 600, color: '#71717A' }}>
                        PHỎNG VẤN SẮP TỚI • 7 NGÀY
                      </Typography>
                    </Box>
                    {upcomingInterviews.map((item) => (
                      <MenuItem
                        key={`interview-${item.id}`}
                        component={NextLink}
                        href="/interviews"
                        onClick={handleCloseNotifMenu}
                        sx={{ alignItems: 'flex-start', whiteSpace: 'normal', py: 1.1 }}
                      >
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.8125rem', color: '#18181B' }}>
                            {item.candidateName} • {item.title}
                          </Typography>
                          <Typography variant="caption" sx={{ display: 'block', color: '#71717A' }}>
                            {item.jobTitle} • {formatNotificationTime(item.startTime)}
                          </Typography>
                        </Box>
                      </MenuItem>
                    ))}
                  </>
                )}
              </>
            )}
          </Menu>

          {/* User Avatar */}
          <IconButton onClick={handleOpenUserMenu} sx={{ p: 0.25, ml: 0.5 }}>
            <Avatar
              src={user?.avatarUrl}
              alt={user?.fullName ?? 'Tài khoản'}
              sx={{ width: 30, height: 30, border: '1px solid #E4E4E7' }}
            >
              {user?.fullName?.slice(0, 1).toUpperCase()}
            </Avatar>
          </IconButton>

          <Menu
            anchorEl={anchorElUser}
            open={Boolean(anchorElUser)}
            onClose={handleCloseUserMenu}
            slotProps={{
              paper: {
                sx: {
                  width: 200,
                  mt: 1,
                  borderRadius: 2,
                  boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
                  border: '1px solid #E4E4E7',
                },
              },
            }}
          >
            <Box sx={{ px: 2, py: 1.25 }}>
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#09090B' }}>
                {user?.fullName ?? 'Tài khoản'}
              </Typography>
              <Typography variant="caption" sx={{ color: '#71717A' }}>
                {user?.email ?? ''}
              </Typography>
            </Box>
            <Divider />
            <MenuItem component={NextLink} href="/settings" onClick={handleCloseUserMenu} sx={{ py: 0.85, fontSize: '0.8125rem' }}>
              <ListItemIcon sx={{ color: '#71717A', minWidth: 28 }}>
                <User size={15} />
              </ListItemIcon>
              Hồ sơ
            </MenuItem>
            <MenuItem component={NextLink} href="/settings" onClick={handleCloseUserMenu} sx={{ py: 0.85, fontSize: '0.8125rem' }}>
              <ListItemIcon sx={{ color: '#71717A', minWidth: 28 }}>
                <Settings size={15} />
              </ListItemIcon>
              Cài đặt tổ chức
            </MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout} sx={{ py: 0.85, fontSize: '0.8125rem', color: '#B91C1C' }}>
              <ListItemIcon sx={{ color: '#B91C1C', minWidth: 28 }}>
                <LogOut size={15} />
              </ListItemIcon>
              Đăng xuất
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;

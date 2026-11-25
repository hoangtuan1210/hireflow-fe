'use client';

import React from 'react';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Avatar,
  Divider,
  ButtonBase,
  Menu,
  MenuItem,
} from '@mui/material';
import NextLink from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuthUser } from '@/hooks/useAuthUser';
import { candidateService } from '@/services/candidateService';
import { INTERVIEWS_UPDATED_EVENT, interviewService } from '@/services/interviewService';
import { jobService } from '@/services/jobService';
import {
  LayoutDashboard,
  Briefcase,
  Users,
  FileSpreadsheet,
  CalendarDays,
  Settings,
  Building2,
  ChevronDown,
  ExternalLink,
  Settings as SettingsIcon,
} from 'lucide-react';

export const SIDEBAR_WIDTH = 240;

interface NavItem {
  title: string;
  path: string;
  icon: React.ReactNode;
  countKey?: SidebarCountKey;
}

type SidebarCountKey = 'jobs' | 'candidates' | 'applications' | 'interviews';
type SidebarCounts = Record<SidebarCountKey, number | null>;

const NAV_ITEMS: NavItem[] = [
  {
    title: 'Tổng quan',
    path: '/dashboard',
    icon: <LayoutDashboard size={17} />,
  },
  {
    title: 'Tin tuyển dụng',
    path: '/jobs',
    icon: <Briefcase size={17} />,
    countKey: 'jobs',
  },
  {
    title: 'Ứng viên',
    path: '/candidates',
    icon: <Users size={17} />,
    countKey: 'candidates',
  },
  {
    title: 'Quy trình tuyển',
    path: '/applications',
    icon: <FileSpreadsheet size={17} />,
    countKey: 'applications',
  },
  {
    title: 'Lịch phỏng vấn',
    path: '/interviews',
    icon: <CalendarDays size={17} />,
    countKey: 'interviews',
  },
  {
    title: 'Cài đặt',
    path: '/settings',
    icon: <Settings size={17} />,
  },
];

interface SidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onMobileClose }) => {
  const pathname = usePathname();
  const user = useAuthUser();
  const [counts, setCounts] = useState<SidebarCounts>({
    jobs: null,
    candidates: null,
    applications: null,
    interviews: null,
  });
  const [organizationMenuAnchor, setOrganizationMenuAnchor] = useState<HTMLElement | null>(null);
  const organizationMenuOpen = Boolean(organizationMenuAnchor);
  const organizationName = user?.organizationName || 'Tổ chức của bạn';
  const colors = {
    surface: '#123F85',
    text: '#FFFFFF',
    muted: '#FFFFFF',
    border: 'rgba(255,255,255,0.2)',
    subtle: 'rgba(255,255,255,0.1)',
    active: '#1D4ED8',
    activeText: '#FFFFFF',
    hover: 'rgba(255,255,255,0.12)',
  };
  const normalizedRole = user?.role?.replace(/^ROLE_/i, '').toUpperCase();
  const organizationRole = normalizedRole === 'OWNER'
    ? 'Chủ sở hữu'
    : normalizedRole === 'ADMIN'
      ? 'Quản trị viên'
      : user?.role || 'Thành viên';

  useEffect(() => {
    let active = true;

    const loadSidebarCounts = async () => {
      const [jobsResult, candidatesResult, interviewsResult] = await Promise.allSettled([
        jobService.getJobs(),
        candidateService.getCandidates(),
        interviewService.getInterviews(),
      ]);
      if (!active) return;

      const jobCount = jobsResult.status === 'fulfilled' && Array.isArray(jobsResult.value.data)
        ? jobsResult.value.data.length
        : null;
      const candidates = candidatesResult.status === 'fulfilled' && Array.isArray(candidatesResult.value)
        ? candidatesResult.value
        : null;
      const interviewCount = interviewsResult.status === 'fulfilled' && Array.isArray(interviewsResult.value)
        ? interviewsResult.value.length
        : null;

      setCounts({
        jobs: jobCount,
        candidates: candidates?.length ?? null,
        applications: candidates?.reduce(
          (total, candidate) => total + (Array.isArray(candidate.applications) ? candidate.applications.length : 0),
          0,
        ) ?? null,
        interviews: interviewCount,
      });

      if (jobsResult.status === 'rejected') {
        console.error('Lỗi khi tải số lượng tin tuyển dụng trên sidebar:', jobsResult.reason);
      } else if (jobCount === null) {
        console.error('Dữ liệu số lượng tin tuyển dụng trên sidebar không hợp lệ.');
      }

      if (candidatesResult.status === 'rejected') {
        console.error('Lỗi khi tải số lượng ứng viên trên sidebar:', candidatesResult.reason);
      } else if (candidates === null) {
        console.error('Dữ liệu số lượng ứng viên trên sidebar không hợp lệ.');
      }

      if (interviewsResult.status === 'rejected') {
        console.error('Lỗi khi tải số lượng lịch phỏng vấn trên sidebar:', interviewsResult.reason);
      } else if (interviewCount === null) {
        console.error('Dữ liệu số lượng lịch phỏng vấn trên sidebar không hợp lệ.');
      }
    };

    const refreshCounts = () => {
      void loadSidebarCounts();
    };

    void loadSidebarCounts();
    window.addEventListener('focus', refreshCounts);
    window.addEventListener(INTERVIEWS_UPDATED_EVENT, refreshCounts);
    return () => {
      active = false;
      window.removeEventListener('focus', refreshCounts);
      window.removeEventListener(INTERVIEWS_UPDATED_EVENT, refreshCounts);
    };
  }, [pathname]);

  const closeOrganizationMenu = () => {
    setOrganizationMenuAnchor(null);
  };

  const handleOrganizationNavigation = () => {
    closeOrganizationMenu();
    if (mobileOpen) onMobileClose();
  };

  const sidebarContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', bgcolor: colors.surface }}>
      {/* Brand Header */}
      <Box sx={{ p: 2, pb: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 2 }}>
          <Box
            sx={{
              width: 28,
              height: 28,
              borderRadius: 1.5,
              bgcolor: '#2563EB',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '0.875rem',
            }}
          >
            H
          </Box>
          <Typography variant="body1" sx={{ fontWeight: 700, color: colors.text, letterSpacing: '-0.02em' }}>
            HireFlow
          </Typography>
        </Box>

        {/* Organization Switcher */}
        <ButtonBase
          id="organization-menu-button"
          aria-label={`Không gian làm việc: ${organizationName}`}
          aria-haspopup="menu"
          aria-expanded={organizationMenuOpen ? 'true' : undefined}
          aria-controls={organizationMenuOpen ? 'organization-menu' : undefined}
          onClick={(event) => setOrganizationMenuAnchor(event.currentTarget)}
          sx={{
            width: '100%',
            px: 1.25,
            py: 0.85,
            borderRadius: 1.5,
            bgcolor: organizationMenuOpen ? colors.active : colors.subtle,
            border: `1px solid ${colors.border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            textAlign: 'left',
            transition: 'background 0.15s ease',
            '&:hover': { bgcolor: colors.active },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
            <Building2 size={14} color={colors.activeText} />
            <Typography variant="body2" noWrap sx={{ fontWeight: 500, fontSize: '0.8125rem', color: colors.text }}>
              {organizationName}
            </Typography>
          </Box>
          <ChevronDown size={13} color={colors.muted} />
        </ButtonBase>
        <Menu
          id="organization-menu"
          anchorEl={organizationMenuAnchor}
          open={organizationMenuOpen}
          onClose={closeOrganizationMenu}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          transformOrigin={{ vertical: 'top', horizontal: 'left' }}
          slotProps={{
            paper: {
              sx: {
                mt: 0.75,
                width: 256,
                border: `1px solid ${colors.border}`,
                bgcolor: colors.surface,
                color: colors.text,
                boxShadow: '0 8px 24px rgba(24, 24, 27, 0.12)',
                '& .MuiMenuItem-root': {
                  color: colors.text,
                  '&:hover': { bgcolor: colors.hover },
                },
              },
            },
          }}
        >
          <Box sx={{ px: 2, py: 1.5 }}>
            <Typography variant="caption" sx={{ display: 'block', color: colors.muted, mb: 0.5 }}>
              KHÔNG GIAN LÀM VIỆC HIỆN TẠI
            </Typography>
            <Typography variant="body2" noWrap sx={{ fontWeight: 600, color: colors.text }}>
              {organizationName}
            </Typography>
            <Typography variant="caption" sx={{ color: colors.muted }}>
              Vai trò: {organizationRole}
            </Typography>
          </Box>
          <Divider sx={{ borderColor: colors.border }} />
          <MenuItem
            component={NextLink}
            href="/settings"
            onClick={handleOrganizationNavigation}
            sx={{ gap: 1.25, py: 1, fontSize: '0.8125rem' }}
          >
            <SettingsIcon size={16} color={colors.muted} />
            Cài đặt tổ chức
          </MenuItem>
          <MenuItem
            component={NextLink}
            href="/careers/jobs"
            onClick={handleOrganizationNavigation}
            sx={{ gap: 1.25, py: 1, fontSize: '0.8125rem' }}
          >
            <ExternalLink size={16} color={colors.muted} />
            Xem trang việc làm
          </MenuItem>
        </Menu>
      </Box>

      {/* Navigation List */}
      <Box sx={{ flex: 1, px: 1.5, py: 1, overflowY: 'auto' }}>
        <List disablePadding>
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.path || pathname.startsWith(item.path + '/');

            return (
              <ListItem key={item.path} disablePadding sx={{ mb: 0.25 }}>
                <ListItemButton
                  component={NextLink}
                  href={item.path}
                  data-active={isActive ? 'true' : 'false'}
                  onClick={() => mobileOpen && onMobileClose()}
                  sx={{
                    borderRadius: 1.5,
                    py: 0.75,
                    px: 1.25,
                    bgcolor: isActive ? colors.active : 'transparent',
                    color: isActive ? colors.activeText : colors.muted,
                    fontWeight: isActive ? 600 : 400,
                    transition: 'all 0.12s ease',
                    '&:hover': {
                      bgcolor: isActive ? colors.active : colors.hover,
                      color: colors.activeText,
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 28,
                      color: isActive ? colors.activeText : colors.muted,
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.title}
                    slotProps={{
                      primary: {
                        sx: {
                          fontSize: '0.8125rem',
                          fontWeight: isActive ? 600 : 400,
                          color: colors.text,
                        },
                      },
                    }}
                  />
                  {item.countKey && counts[item.countKey] !== null && (
                    <Box
                      sx={{
                        minWidth: 22,
                        px: 0.75,
                        py: 0.25,
                        borderRadius: 1,
                        bgcolor: isActive ? '#2563EB' : colors.subtle,
                        border: `1px solid ${isActive ? '#2563EB' : colors.border}`,
                        color: '#FFFFFF',
                        fontSize: '0.6875rem',
                        fontWeight: 600,
                        lineHeight: 1.2,
                        textAlign: 'center',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {counts[item.countKey]?.toLocaleString('vi-VN')}
                    </Box>
                  )}
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      <Divider sx={{ borderColor: colors.border }} />

      {/* User Info */}
      <Box sx={{ p: 1.5 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            p: 0.75,
            borderRadius: 1.5,
            '&:hover': { bgcolor: colors.hover },
            cursor: 'pointer',
          }}
        >
          <Avatar
            src={user?.avatarUrl}
            alt={user?.fullName ?? 'Tài khoản'}
            sx={{ width: 28, height: 28, bgcolor: '#2563EB' }}
          >
            {user?.fullName?.slice(0, 1).toUpperCase()}
          </Avatar>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.8125rem', color: colors.text }} noWrap>
              {user?.fullName ?? 'Tài khoản'}
            </Typography>
            <Typography variant="caption" sx={{ color: colors.muted, fontSize: '0.6875rem', display: 'block' }} noWrap>
              {user?.role ?? ''}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );

  return (
    <>
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: SIDEBAR_WIDTH,
            borderRight: `1px solid ${colors.border}`,
            borderRadius: 0,
            bgcolor: colors.surface,
          },
        }}
      >
        {sidebarContent}
      </Drawer>

      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          width: SIDEBAR_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: SIDEBAR_WIDTH,
            borderRight: `1px solid ${colors.border}`,
            borderRadius: 0,
            bgcolor: colors.surface,
          },
        }}
        open
      >
        {sidebarContent}
      </Drawer>
    </>
  );
};

export default Sidebar;

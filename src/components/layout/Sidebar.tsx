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
} from '@mui/material';
import NextLink from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Briefcase,
  Users,
  FileSpreadsheet,
  CalendarDays,
  Settings,
  Building2,
  ChevronDown,
} from 'lucide-react';

export const SIDEBAR_WIDTH = 240;

interface NavItem {
  title: string;
  path: string;
  icon: React.ReactNode;
  badge?: number | string;
}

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
    badge: 18,
  },
  {
    title: 'Ứng viên',
    path: '/candidates',
    icon: <Users size={17} />,
  },
  {
    title: 'Quy trình tuyển',
    path: '/applications',
    icon: <FileSpreadsheet size={17} />,
    badge: 12,
  },
  {
    title: 'Lịch phỏng vấn',
    path: '/interviews',
    icon: <CalendarDays size={17} />,
    badge: 6,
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

  const sidebarContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', bgcolor: '#FFFFFF' }}>
      {/* Brand Header */}
      <Box sx={{ p: 2, pb: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 2 }}>
          <Box
            sx={{
              width: 28,
              height: 28,
              borderRadius: 1.5,
              bgcolor: '#18181B',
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
          <Typography variant="body1" sx={{ fontWeight: 600, color: '#09090B', letterSpacing: '-0.02em' }}>
            HireFlow
          </Typography>
        </Box>

        {/* Organization Switcher */}
        <Box
          sx={{
            px: 1.25,
            py: 0.85,
            borderRadius: 1.5,
            bgcolor: '#F4F4F5',
            border: '1px solid #E4E4E7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            transition: 'background 0.15s ease',
            '&:hover': { bgcolor: '#E4E4E7' },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
            <Building2 size={14} color="#71717A" />
            <Typography variant="body2" noWrap sx={{ fontWeight: 500, fontSize: '0.8125rem', color: '#18181B' }}>
              TechCorp VN
            </Typography>
          </Box>
          <ChevronDown size={13} color="#71717A" />
        </Box>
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
                  onClick={() => mobileOpen && onMobileClose()}
                  sx={{
                    borderRadius: 1.5,
                    py: 0.75,
                    px: 1.25,
                    bgcolor: isActive ? '#F4F4F5' : 'transparent',
                    color: isActive ? '#09090B' : '#71717A',
                    fontWeight: isActive ? 600 : 400,
                    transition: 'all 0.12s ease',
                    '&:hover': {
                      bgcolor: isActive ? '#F4F4F5' : '#FAFAFA',
                      color: '#09090B',
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 28,
                      color: isActive ? '#09090B' : '#A1A1AA',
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
                        },
                      },
                    }}
                  />
                  {item.badge !== undefined && (
                    <Box
                      sx={{
                        px: 0.75,
                        py: 0.15,
                        borderRadius: 1,
                        bgcolor: isActive ? '#E4E4E7' : '#F4F4F5',
                        color: '#71717A',
                        fontSize: '0.6875rem',
                        fontWeight: 600,
                        lineHeight: 1.2,
                      }}
                    >
                      {item.badge}
                    </Box>
                  )}
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      <Divider />

      {/* User Info */}
      <Box sx={{ p: 1.5 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            p: 0.75,
            borderRadius: 1.5,
            '&:hover': { bgcolor: '#F4F4F5' },
            cursor: 'pointer',
          }}
        >
          <Avatar
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80"
            alt="Hoàng Tuấn"
            sx={{ width: 28, height: 28 }}
          />
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.8125rem', color: '#18181B' }} noWrap>
              Hoàng Tuấn
            </Typography>
            <Typography variant="caption" sx={{ color: '#A1A1AA', fontSize: '0.6875rem' }} noWrap display="block">
              HR Lead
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
            borderRight: '1px solid #E4E4E7',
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
            borderRight: '1px solid #E4E4E7',
            bgcolor: '#FFFFFF',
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

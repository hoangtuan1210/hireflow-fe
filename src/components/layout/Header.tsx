'use client';

import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  IconButton,
  Box,
  Badge,
  Menu,
  MenuItem,
  Typography,
  Avatar,
  Divider,
  Button,
  ListItemIcon,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Bell,
  Plus,
  User,
  Settings,
  LogOut,
} from 'lucide-react';
import NextLink from 'next/link';
import SearchInput from '@/components/common/SearchInput';

interface HeaderProps {
  onToggleMobileSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleMobileSidebar }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [anchorElUser, setAnchorElUser] = useState<null | HTMLElement>(null);
  const [anchorElNotif, setAnchorElNotif] = useState<null | HTMLElement>(null);

  const handleOpenUserMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElUser(event.currentTarget);
  };
  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleOpenNotifMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElNotif(event.currentTarget);
  };
  const handleCloseNotifMenu = () => {
    setAnchorElNotif(null);
  };

  return (
    <AppBar
      position="sticky"
      color="inherit"
      elevation={0}
      sx={{
        bgcolor: '#FFFFFF',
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

          <SearchInput
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Tìm ứng viên, tin tuyển..."
            width={{ xs: 160, sm: 220, md: 280 }}
          />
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
              bgcolor: '#18181B',
              color: '#FFFFFF',
              borderRadius: 1.5,
              px: 1.5,
              py: 0.6,
              fontSize: '0.8125rem',
              fontWeight: 500,
              '&:hover': { bgcolor: '#27272A' },
            }}
          >
            Đăng tin
          </Button>

          {/* Notifications */}
          <IconButton
            onClick={handleOpenNotifMenu}
            size="small"
            sx={{
              color: '#71717A',
              border: '1px solid #E4E4E7',
              borderRadius: 1.5,
              p: 0.75,
              '&:hover': { bgcolor: '#F4F4F5' },
            }}
          >
            <Badge
              variant="dot"
              color="error"
              sx={{ '& .MuiBadge-dot': { width: 6, height: 6 } }}
            >
              <Bell size={15} />
            </Badge>
          </IconButton>

          <Menu
            anchorEl={anchorElNotif}
            open={Boolean(anchorElNotif)}
            onClose={handleCloseNotifMenu}
            slotProps={{
              paper: {
                sx: {
                  width: 300,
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
                Thông báo mới
              </Typography>
            </Box>
            <Divider />
            <MenuItem onClick={handleCloseNotifMenu} sx={{ py: 1.25 }}>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.8125rem' }}>
                  Nguyễn Văn An nộp đơn ứng tuyển
                </Typography>
                <Typography variant="caption" sx={{ color: '#71717A' }}>
                  Senior React Developer • 10 phút trước
                </Typography>
              </Box>
            </MenuItem>
            <MenuItem onClick={handleCloseNotifMenu} sx={{ py: 1.25 }}>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.8125rem' }}>
                  Phỏng vấn lúc 14:00 hôm nay
                </Typography>
                <Typography variant="caption" sx={{ color: '#71717A' }}>
                  Ứng viên Trần Thị Mai • Vòng Kỹ thuật
                </Typography>
              </Box>
            </MenuItem>
          </Menu>

          {/* User Avatar */}
          <IconButton onClick={handleOpenUserMenu} sx={{ p: 0.25, ml: 0.5 }}>
            <Avatar
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80"
              alt="Hoàng Tuấn"
              sx={{ width: 30, height: 30, border: '1px solid #E4E4E7' }}
            />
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
                Hoàng Tuấn
              </Typography>
              <Typography variant="caption" sx={{ color: '#71717A' }}>
                hoangtuan@hireflow.io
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
            <MenuItem onClick={handleCloseUserMenu} sx={{ py: 0.85, fontSize: '0.8125rem', color: '#B91C1C' }}>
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

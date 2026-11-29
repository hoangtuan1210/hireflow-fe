'use client';

import { useState } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { Avatar, Box, Button, Divider, IconButton, Menu, MenuItem, Stack, Typography } from '@mui/material';
import { ArrowUpRight, Bell, Bookmark, ChevronDown, FilePlus2, FileText, LogOut, Menu as MenuIcon, Sparkles } from 'lucide-react';
import { useAuthUser } from '@/hooks/useAuthUser';
import { clearAuthSession, isCandidateAccount } from '@/services/authService';

export default function CandidateNavigation() {
  const user = useAuthUser();
  const router = useRouter();
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [accountMenuAnchor, setAccountMenuAnchor] = useState<HTMLElement | null>(null);
  const isCandidate = isCandidateAccount(user?.role);
  const accountHref = isCandidateAccount(user?.role) ? '/candidate/dashboard' : '/candidate/login';
  const accountLabel = isCandidateAccount(user?.role) ? 'Tài khoản ứng viên' : 'Đăng nhập ứng viên';

  const handleLogout = () => {
    setAccountMenuAnchor(null);
    clearAuthSession();
    router.replace('/');
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Stack direction="row" spacing={0.75} sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center' }}>
        <Button component={NextLink} href="/careers/jobs" sx={{ color: '#475569', fontWeight: 600 }}>
          Tìm việc
        </Button>
        {isCandidate && (
          <Button component={NextLink} href="/candidate/cv-builder" sx={{ color: '#475569', fontWeight: 600 }}>
            Tạo CV
          </Button>
        )}
        {isCandidate && (
          <Button component={NextLink} href="/candidate/cv-review" sx={{ color: '#475569', fontWeight: 600 }}>
            Đánh giá CV
          </Button>
        )}
        {!isCandidate && (
          <Button component={NextLink} href={accountHref} sx={{ color: '#475569', fontWeight: 600 }}>
            {accountLabel}
          </Button>
        )}
        <Button
          component={NextLink}
          href="/login"
          variant="outlined"
          size="small"
          endIcon={<ArrowUpRight size={14} />}
          sx={{ borderColor: '#BFDBFE', color: '#1D4ED8', borderRadius: 0 }}
        >
          Nhà tuyển dụng
        </Button>
      </Stack>

      {isCandidate && (
        <Button
          aria-label="Mở menu tài khoản ứng viên"
          aria-haspopup="menu"
          aria-expanded={accountMenuAnchor ? 'true' : undefined}
          onClick={(event) => setAccountMenuAnchor(event.currentTarget)}
          startIcon={
            <Avatar
              src={user?.avatarUrl}
              sx={{ width: 34, height: 34, bgcolor: '#DBEAFE', color: '#1E40AF', fontWeight: 750 }}
            >
              {user?.fullName?.trim().slice(0, 1).toUpperCase() || 'U'}
            </Avatar>
          }
          endIcon={<ChevronDown size={15} />}
          sx={{ minWidth: 0, px: 1, color: '#334155', textTransform: 'none' }}
        >
          <Typography sx={{ display: { xs: 'none', sm: 'block' }, maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 650 }}>
            {user?.fullName}
          </Typography>
        </Button>
      )}

      <IconButton
        aria-label="Mở menu điều hướng"
        aria-haspopup="menu"
        aria-expanded={menuAnchor ? 'true' : undefined}
        onClick={(event) => setMenuAnchor(event.currentTarget)}
        sx={{ display: { xs: 'inline-flex', sm: 'none' }, color: '#334155' }}
      >
        <MenuIcon size={20} />
      </IconButton>
      <Menu
        anchorEl={accountMenuAnchor}
        open={Boolean(accountMenuAnchor)}
        onClose={() => setAccountMenuAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { minWidth: 260, borderRadius: 0 } } }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography sx={{ fontWeight: 750, color: '#172554' }}>{user?.fullName}</Typography>
          <Typography variant="body2" sx={{ mt: 0.25, color: '#64748B', overflowWrap: 'anywhere' }}>{user?.email}</Typography>
        </Box>
        <Divider />
        <MenuItem component={NextLink} href="/candidate/dashboard?tab=applications" onClick={() => setAccountMenuAnchor(null)}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <FileText size={17} />
            Hồ sơ ứng tuyển
          </Box>
        </MenuItem>
        <MenuItem component={NextLink} href="/candidate/dashboard?tab=saved" onClick={() => setAccountMenuAnchor(null)}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Bookmark size={17} />
            Việc làm đã lưu
          </Box>
        </MenuItem>
        <MenuItem component={NextLink} href="/candidate/dashboard?tab=notifications" onClick={() => setAccountMenuAnchor(null)}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Bell size={17} />
            Thông báo
          </Box>
        </MenuItem>
        <MenuItem component={NextLink} href="/candidate/cv-builder" onClick={() => setAccountMenuAnchor(null)}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <FilePlus2 size={17} />
            Tạo CV bằng mẫu
          </Box>
        </MenuItem>
        <MenuItem component={NextLink} href="/candidate/cv-review" onClick={() => setAccountMenuAnchor(null)}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Sparkles size={17} />
            Đánh giá CV bằng AI
          </Box>
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleLogout}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <LogOut size={17} />
            Đăng xuất
          </Box>
        </MenuItem>
      </Menu>
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { borderRadius: 0 } } }}
      >
        <MenuItem component={NextLink} href="/careers/jobs" onClick={() => setMenuAnchor(null)}>
          Tìm việc
        </MenuItem>
        <MenuItem component={NextLink} href={accountHref} onClick={() => setMenuAnchor(null)}>
          {accountLabel}
        </MenuItem>
        {isCandidate && (
          <MenuItem component={NextLink} href="/candidate/cv-builder" onClick={() => setMenuAnchor(null)}>
            Tạo CV
          </MenuItem>
        )}
        {isCandidate && (
          <MenuItem component={NextLink} href="/candidate/cv-review" onClick={() => setMenuAnchor(null)}>
            Đánh giá CV bằng AI
          </MenuItem>
        )}
        <MenuItem component={NextLink} href="/login" onClick={() => setMenuAnchor(null)}>
          Nhà tuyển dụng
        </MenuItem>
      </Menu>
    </Box>
  );
}

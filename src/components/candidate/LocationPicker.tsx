'use client';

import { useRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent } from 'react';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  Grid,
  IconButton,
  InputAdornment,
  Popover,
  TextField,
  Typography,
} from '@mui/material';
import { ChevronDown, MapPin, X } from 'lucide-react';
import {
  getVietnamProvinces,
  getVietnamWards,
  type ProvinceOption,
  type WardOption,
} from '@/services/vietnamLocationService';

interface LocationPickerProps {
  value: string;
  onChange: (value: string) => void;
}

export default function LocationPicker({ value, onChange }: LocationPickerProps) {
  const [popoverAnchor, setPopoverAnchor] = useState<HTMLElement | null>(null);
  const [provinces, setProvinces] = useState<ProvinceOption[]>([]);
  const [wards, setWards] = useState<WardOption[]>([]);
  const [wardsByProvince, setWardsByProvince] = useState<Map<number, WardOption[]>>(new Map());
  const [selectedProvince, setSelectedProvince] = useState<ProvinceOption | null>(null);
  const [selectedWard, setSelectedWard] = useState<WardOption | null>(null);
  const [loadingProvinces, setLoadingProvinces] = useState(false);
  const [loadingWards, setLoadingWards] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const wardRequestId = useRef(0);

  const loadProvinces = async () => {
    setLoadingProvinces(true);
    setLocationError(null);
    try {
      setProvinces(await getVietnamProvinces());
    } catch (error: unknown) {
      console.error('Không thể tải danh sách tỉnh/thành phố:', error);
      setLocationError('Chưa thể tải danh sách tỉnh/thành phố. Vui lòng thử lại.');
    } finally {
      setLoadingProvinces(false);
    }
  };

  const loadWards = async (province: ProvinceOption | null) => {
    const requestId = ++wardRequestId.current;
    if (!province) {
      setWards([]);
      setLoadingWards(false);
      return;
    }

    const cachedWards = wardsByProvince.get(province.code);
    if (cachedWards) {
      setWards(cachedWards);
      setLoadingWards(false);
      setLocationError(null);
      return;
    }

    setLoadingWards(true);
    setLocationError(null);
    try {
      const provinceWards = await getVietnamWards(province.code);
      if (requestId !== wardRequestId.current) return;
      setWardsByProvince((current) => new Map(current).set(province.code, provinceWards));
      setWards(provinceWards);
    } catch (error: unknown) {
      if (requestId !== wardRequestId.current) return;
      console.error('Không thể tải danh sách phường/xã:', error);
      setLocationError('Chưa thể tải danh sách phường/xã. Vui lòng thử lại.');
    } finally {
      if (requestId === wardRequestId.current) setLoadingWards(false);
    }
  };

  const openPicker = (anchor: HTMLElement) => {
    setPopoverAnchor(anchor);
    if (provinces.length === 0 && !loadingProvinces) void loadProvinces();
  };

  const handleOpen = (event: MouseEvent<HTMLDivElement>) => openPicker(event.currentTarget);
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openPicker(event.currentTarget);
    }
  };

  const handleProvinceChange = (_event: unknown, province: ProvinceOption | null) => {
    setSelectedProvince(province);
    setSelectedWard(null);
    setWards([]);
    onChange(province?.name ?? '');
    void loadWards(province);
  };

  const handleWardChange = (_event: unknown, ward: WardOption | null) => {
    setSelectedWard(ward);
    onChange([selectedProvince?.name, ward?.name].filter(Boolean).join(', '));
  };

  const clearLocation = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setSelectedProvince(null);
    setSelectedWard(null);
    setWards([]);
    setLocationError(null);
    wardRequestId.current += 1;
    onChange('');
  };

  const retryLocationLoad = () => {
    if (selectedProvince) {
      void loadWards(selectedProvince);
    } else {
      void loadProvinces();
    }
  };

  return (
    <>
      <TextField
        value={value}
        onClick={handleOpen}
        onKeyDown={handleKeyDown}
        placeholder="Chọn tỉnh/thành phố, phường/xã"
        aria-label="Chọn địa điểm làm việc"
        size="small"
        fullWidth
        sx={{ flex: 1 }}
        slotProps={{
          input: {
            readOnly: true,
            startAdornment: (
              <InputAdornment position="start">
                <MapPin size={17} color="#2563EB" />
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
                {value ? (
                  <IconButton aria-label="Xóa địa điểm" size="small" onClick={clearLocation} edge="end">
                    <X size={15} />
                  </IconButton>
                ) : (
                  <ChevronDown size={16} color="#64748B" />
                )}
              </InputAdornment>
            ),
          },
          htmlInput: {
            'aria-haspopup': 'dialog',
            'aria-expanded': Boolean(popoverAnchor),
          },
        }}
      />

      <Popover
        open={Boolean(popoverAnchor)}
        anchorEl={popoverAnchor}
        onClose={() => setPopoverAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            role: 'dialog',
            'aria-labelledby': 'location-picker-title',
            sx: {
              width: { xs: 'calc(100vw - 32px)', sm: 560 },
              maxWidth: 'calc(100vw - 32px)',
              borderRadius: 0,
            },
          },
        }}
      >
        <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Typography id="location-picker-title" sx={{ fontWeight: 750, color: '#172554' }}>
            Chọn địa điểm làm việc
          </Typography>
          <Typography variant="body2" sx={{ mt: 0.5, mb: 2, color: '#64748B' }}>
            Chọn tỉnh/thành phố trước, sau đó chọn phường/xã nếu muốn tìm cụ thể hơn.
          </Typography>

          {locationError && (
            <Alert
              severity="error"
              action={<Button color="inherit" size="small" onClick={retryLocationLoad}>Thử lại</Button>}
              sx={{ mb: 2, borderRadius: 0 }}
            >
              {locationError}
            </Alert>
          )}

          <Grid container spacing={1.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Autocomplete
                options={provinces}
                value={selectedProvince}
                onChange={handleProvinceChange}
                getOptionLabel={(option) => option.name}
                isOptionEqualToValue={(option, selected) => option.code === selected.code}
                loading={loadingProvinces}
                noOptionsText={loadingProvinces ? 'Đang tải...' : 'Không có kết quả'}
                slotProps={{ paper: { sx: { borderRadius: 0 } } }}
                renderInput={(params) => (
                  <TextField {...params} label="Tỉnh/Thành phố" placeholder="Chọn tỉnh/thành phố" size="small" sx={{ '& .MuiOutlinedInput-root': { borderRadius: 0 } }} />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Autocomplete
                options={wards}
                value={selectedWard}
                onChange={handleWardChange}
                getOptionLabel={(option) => option.name}
                isOptionEqualToValue={(option, selected) => option.code === selected.code}
                loading={loadingWards}
                disabled={!selectedProvince || loadingProvinces}
                slotProps={{ paper: { sx: { borderRadius: 0 } } }}
                noOptionsText={
                  !selectedProvince
                    ? 'Hãy chọn tỉnh/thành phố trước'
                    : loadingWards
                      ? 'Đang tải...'
                      : 'Không có kết quả'
                }
                renderInput={(params) => (
                  <TextField {...params} label="Phường/Xã" placeholder="Tất cả phường/xã" size="small" sx={{ '& .MuiOutlinedInput-root': { borderRadius: 0 } }} />
                )}
              />
            </Grid>
          </Grid>

          {loadingProvinces && (
            <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 1, color: '#64748B' }}>
              <CircularProgress size={15} />
              <Typography variant="caption">Đang tải danh sách địa điểm...</Typography>
            </Box>
          )}

          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
            <Button onClick={() => setPopoverAnchor(null)} variant="contained" sx={{ bgcolor: '#2563EB', '&:hover': { bgcolor: '#1D4ED8' } }}>
              Xong
            </Button>
          </Box>
        </Box>
      </Popover>
    </>
  );
}

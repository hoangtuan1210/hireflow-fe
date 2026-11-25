'use client';

import React from 'react';
import { TextField, InputAdornment, IconButton, Box, Typography, SxProps, Theme } from '@mui/material';
import { Search, X } from 'lucide-react';

interface SearchInputProps {
  value: string;
  onChange: (val: string) => void;
  onFocus?: React.FocusEventHandler<HTMLInputElement>;
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
  inputRef?: React.Ref<HTMLInputElement>;
  placeholder?: string;
  width?: number | string | Partial<Record<'xs' | 'sm' | 'md' | 'lg' | 'xl', number | string>>;
  sx?: SxProps<Theme>;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  onFocus,
  onKeyDown,
  inputRef,
  placeholder = 'Tìm kiếm...',
  width = 260,
  sx,
}) => {
  return (
    <TextField
      size="small"
      inputRef={inputRef}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onFocus={onFocus}
      onKeyDown={onKeyDown}
      placeholder={placeholder}
      sx={{
        width,
        '& .MuiOutlinedInput-root': {
          bgcolor: 'background.paper',
          borderRadius: 1.5,
          fontSize: '0.8125rem',
          height: 34,
          '& fieldset': {
            borderColor: 'divider',
          },
          '&:hover fieldset': {
            borderColor: '#D4D4D8',
          },
          '&.Mui-focused fieldset': {
            borderColor: '#18181B',
            borderWidth: 1,
          },
        },
        ...sx,
      }}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <Search size={14} color="#A1A1AA" />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              {value ? (
                <IconButton size="small" onClick={() => onChange('')} edge="end" sx={{ p: 0.25 }}>
                  <X size={13} color="#A1A1AA" />
                </IconButton>
              ) : (
                <Box
                  sx={{
                    px: 0.6,
                    py: 0.1,
                    borderRadius: 1,
                    bgcolor: '#F4F4F5',
                    border: '1px solid #E4E4E7',
                  }}
                >
                  <Typography variant="caption" sx={{ color: '#A1A1AA', fontSize: '0.6875rem', fontWeight: 600 }}>
                    ⌘K
                  </Typography>
                </Box>
              )}
            </InputAdornment>
          ),
        },
      }}
    />
  );
};

export default SearchInput;

'use client';

import React, { useState } from 'react';
import {
  Box,
  Button,
  FormControl,
  Select,
  MenuItem,
  Typography,
} from '@mui/material';
import { Plus, SlidersHorizontal } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import SearchInput from '@/components/common/SearchInput';
import KanbanBoard from '@/features/applications/components/KanbanBoard';

const JOB_FILTER_OPTIONS = [
  { id: 'all', title: 'Tất cả vị trí tuyển dụng' },
  { id: 'job-1', title: 'Senior Fullstack Engineer' },
  { id: 'job-2', title: 'Product Manager (SaaS ATS)' },
  { id: 'job-3', title: 'UI/UX Product Designer' },
  { id: 'job-4', title: 'DevOps & Cloud Engineer' },
];

export default function ApplicationsPipelinePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedJobId, setSelectedJobId] = useState('all');

  return (
    <Box sx={{ pb: 3, display: 'flex', flexDirection: 'column', height: 'calc(100vh - 90px)' }}>
      {/* Page Header */}
      <PageHeader
        title="Quy trình ứng tuyển"
        subtitle="Kéo thả ứng viên giữa các cột để cập nhật giai đoạn tuyển dụng"
        breadcrumbs={[
          { label: 'HireFlow', href: '/dashboard' },
          { label: 'Quy trình ứng tuyển' },
        ]}
        actions={
          <Button
            variant="contained"
            size="small"
            startIcon={<Plus size={14} />}
            sx={{
              bgcolor: '#18181B',
              color: '#FFFFFF',
              fontWeight: 500,
              borderRadius: 1.5,
              height: 32,
              fontSize: '0.8125rem',
              '&:hover': { bgcolor: '#27272A' },
            }}
          >
            Thêm ứng viên
          </Button>
        }
      />

      <Box
        sx={{
          mb: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          flexWrap: 'wrap',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <SearchInput
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Tìm theo tên ứng viên, vị trí..."
            width={280}
          />

          <FormControl size="small" sx={{ minWidth: 200 }}>
            <Select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              startAdornment={
                <Box sx={{ mr: 1, display: 'flex', alignItems: 'center', color: '#71717A' }}>
                  <SlidersHorizontal size={14} />
                </Box>
              }
              sx={{ 
                bgcolor: '#FFFFFF',
                borderRadius: 1.5,
                fontSize: '0.8125rem',
                height: 34,
                '& fieldset': { borderColor: '#E4E4E7' },
                '&:hover fieldset': { borderColor: '#D4D4D8' },
              }}
            >
              {JOB_FILTER_OPTIONS.map((opt) => (
                <MenuItem key={opt.id} value={opt.id} sx={{ fontSize: '0.8125rem' }}>
                  {opt.title}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        <Typography variant="caption" sx={{ color: '#71717A', fontSize: '0.75rem' }}>
          Mẹo: Giữ và kéo thả thẻ ứng viên sang cột khác để đổi vòng tuyển dụng
        </Typography>
      </Box>

      {/* Drag & Drop Interactive Kanban Board */}
      <Box sx={{ flex: 1, minHeight: 0 }}>
        <KanbanBoard searchTerm={searchTerm} selectedJobId={selectedJobId} />
      </Box>
    </Box>
  );
}

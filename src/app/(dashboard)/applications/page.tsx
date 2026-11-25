'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  FormControl,
  Select,
  MenuItem,
  Typography,
  Alert,
  CircularProgress,
} from '@mui/material';
import { SlidersHorizontal } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import SearchInput from '@/components/common/SearchInput';
import KanbanBoard from '@/features/applications/components/KanbanBoard';
import { candidateService, CandidateApiResponse } from '@/services/candidateService';
import { KanbanCandidateItem } from '@/features/applications/types';

export default function ApplicationsPipelinePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedJobId, setSelectedJobId] = useState('all');
  const [candidates, setCandidates] = useState<CandidateApiResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    candidateService.getCandidates()
      .then((response) => {
        if (active) setCandidates(response);
      })
      .catch((requestError: unknown) => {
        console.error('Lỗi khi tải dữ liệu quy trình tuyển dụng:', requestError);
        if (active) setError('Không thể tải dữ liệu quy trình tuyển dụng. Vui lòng thử lại.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const pipelineCandidates = useMemo<KanbanCandidateItem[]>(() =>
    candidates.flatMap((candidate) => candidate.applications.map((application) => ({
      id: application.id,
      fullName: candidate.fullName,
      email: candidate.email,
      phone: candidate.phone,
      appliedJobTitle: application.jobTitle,
      appliedJobId: application.jobId,
      stage: application.status,
      appliedAt: new Date(application.appliedAt).toLocaleDateString('vi-VN'),
      tags: [],
    }))),
  [candidates]);

  const jobFilterOptions = useMemo(() => {
    const jobs = new Map<string, string>();
    candidates.forEach((candidate) => {
      candidate.applications.forEach((application) => {
        jobs.set(application.jobId, application.jobTitle);
      });
    });
    return [
      { id: 'all', title: 'Tất cả vị trí tuyển dụng' },
      ...Array.from(jobs, ([id, title]) => ({ id, title })),
    ];
  }, [candidates]);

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
              {jobFilterOptions.map((opt) => (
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
      <Box sx={{ flex: 1, minHeight: 0, position: 'relative' }}>
        {error ? (
          <Alert severity="error">{error}</Alert>
        ) : loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress size={26} />
          </Box>
        ) : (
          <KanbanBoard
            initialCandidates={pipelineCandidates}
            searchTerm={searchTerm}
            selectedJobId={selectedJobId}
          />
        )}
      </Box>
    </Box>
  );
}

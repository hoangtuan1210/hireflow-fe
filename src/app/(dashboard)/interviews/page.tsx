'use client';

import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  Snackbar,
  TextField,
  Typography,
} from '@mui/material';
import { ArrowUpRight, MapPin, Plus, Video } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import { candidateService, CandidateApiResponse } from '@/services/candidateService';
import {
  interviewService,
  InterviewApiResponse,
  InterviewType,
} from '@/services/interviewService';

interface InterviewForm {
  applicationId: string;
  title: string;
  interviewType: InterviewType;
  meetingUrl: string;
  location: string;
  startTime: string;
  endTime: string;
}

const EMPTY_FORM: InterviewForm = {
  applicationId: '',
  title: '',
  interviewType: 'ONLINE',
  meetingUrl: '',
  location: '',
  startTime: '',
  endTime: '',
};

const INTERVIEW_TYPES: { value: InterviewType; label: string }[] = [
  { value: 'ONLINE', label: 'Trực tuyến' },
  { value: 'OFFLINE', label: 'Trực tiếp' },
  { value: 'PHONE', label: 'Điện thoại' },
];

const formatDateTime = (value: string) => new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'medium',
  timeStyle: 'short',
}).format(new Date(value));

export default function InterviewsPage() {
  const [interviews, setInterviews] = useState<InterviewApiResponse[]>([]);
  const [candidates, setCandidates] = useState<CandidateApiResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<InterviewForm>(EMPTY_FORM);

  useEffect(() => {
    let active = true;
    Promise.all([interviewService.getInterviews(), candidateService.getCandidates()])
      .then(([interviewList, candidateList]) => {
        if (!active) return;
        setInterviews(interviewList);
        setCandidates(candidateList);
      })
      .catch((requestError: unknown) => {
        console.error('Lỗi khi tải lịch phỏng vấn:', requestError);
        if (active) setError('Không thể tải lịch phỏng vấn. Vui lòng thử lại.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const applicationOptions = useMemo(() =>
    candidates.flatMap((candidate) => candidate.applications
      .filter((application) => !['HIRED', 'REJECTED', 'WITHDRAWN'].includes(application.status))
      .map((application) => ({
        id: application.id,
        label: `${candidate.fullName} — ${application.jobTitle}`,
      }))),
  [candidates]);

  const updateForm = <K extends keyof InterviewForm>(key: K, value: InterviewForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSchedule = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      setSaving(true);
      setError(null);
      const scheduled = await interviewService.scheduleInterview({
        applicationId: form.applicationId,
        title: form.title,
        interviewType: form.interviewType,
        meetingUrl: form.meetingUrl || undefined,
        location: form.location || undefined,
        startTime: new Date(form.startTime).toISOString(),
        endTime: new Date(form.endTime).toISOString(),
      });
      setInterviews((current) => [...current, scheduled]
        .sort((first, second) => Date.parse(first.startTime) - Date.parse(second.startTime)));
      setDialogOpen(false);
      setForm(EMPTY_FORM);
      setToast(`Đã lưu lịch phỏng vấn cho ${scheduled.candidateName}. Hệ thống sẽ gửi email thông báo.`);
    } catch (requestError: unknown) {
      console.error('Lỗi khi lên lịch phỏng vấn:', requestError);
      setError(axios.isAxiosError<{ message?: string }>(requestError)
        ? requestError.response?.data?.message ?? 'Không thể lên lịch phỏng vấn. Vui lòng thử lại.'
        : 'Không thể lên lịch phỏng vấn. Vui lòng thử lại.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box sx={{ pb: 3 }}>
      <PageHeader
        title="Lịch phỏng vấn"
        subtitle="Quản lý lịch phỏng vấn và gửi thông tin lịch hẹn đến ứng viên"
        breadcrumbs={[
          { label: 'HireFlow', href: '/dashboard' },
          { label: 'Lịch phỏng vấn' },
        ]}
        actions={
          <Button
            variant="contained"
            startIcon={<Plus size={14} />}
            onClick={() => {
              setError(null);
              setDialogOpen(true);
            }}
            disabled={applicationOptions.length === 0}
            sx={{
              bgcolor: '#2563EB',
              color: '#FFFFFF',
              fontWeight: 500,
              borderRadius: 1.5,
              '&:hover': { bgcolor: '#1D4ED8' },
            }}
          >
            Lên lịch mới
          </Button>
        }
      />

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress size={28} />
        </Box>
      ) : interviews.length === 0 ? (
        <Card sx={{ p: 5, textAlign: 'center' }}>
          <Typography variant="body2" sx={{ color: '#71717A' }}>
            Chưa có lịch phỏng vấn. Hãy lên lịch để gửi email thông tin cho ứng viên.
          </Typography>
        </Card>
      ) : (
        <Grid container spacing={2}>
          {interviews.map((item) => (
            <Grid key={item.id} size={{ xs: 12, md: 6, lg: 4 }}>
              <Card sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                      <Avatar alt={item.candidateName} sx={{ width: 32, height: 32 }}>
                        {item.candidateName.slice(0, 1).toUpperCase()}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#09090B', fontSize: '0.8125rem' }}>
                          {item.candidateName}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#71717A', fontSize: '0.6875rem' }}>
                          {item.jobTitle}
                        </Typography>
                      </Box>
                    </Box>
                    <Typography
                      component="time"
                      dateTime={item.startTime}
                      variant="caption"
                      sx={{ fontWeight: 500, fontSize: '0.6875rem', bgcolor: '#F4F4F5', px: 0.75, py: 0.25, borderRadius: 1, color: '#27272A' }}
                    >
                      {formatDateTime(item.startTime)}
                    </Typography>
                  </Box>

                  <Typography variant="body2" sx={{ color: '#3F3F46', fontSize: '0.8125rem', mb: 1, fontWeight: 500 }}>
                    {item.title}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#71717A', display: 'block', mb: 1.5 }}>
                    Kết thúc: {formatDateTime(item.endTime)}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#71717A', display: 'block', mb: 1.5 }}>
                    Hình thức: {INTERVIEW_TYPES.find((type) => type.value === item.interviewType)?.label}
                  </Typography>
                  {item.scheduledBy && (
                    <Typography variant="caption" sx={{ color: '#A1A1AA', display: 'block', mb: 1.5 }}>
                      Người lên lịch: {item.scheduledBy}
                    </Typography>
                  )}
                  {item.location && (
                    <Typography variant="caption" sx={{ color: '#71717A', display: 'flex', alignItems: 'center', gap: 0.5, mb: 1.5 }}>
                      <MapPin size={13} /> {item.location}
                    </Typography>
                  )}
                </Box>

                {item.meetingUrl ? (
                  <Button
                    variant="outlined"
                    size="small"
                    fullWidth
                    href={item.meetingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    endIcon={<ArrowUpRight size={13} />}
                    sx={{ borderRadius: 1.5, fontSize: '0.75rem', color: '#18181B', borderColor: '#E4E4E7' }}
                  >
                    <Video size={14} style={{ marginRight: 6 }} /> Tham gia phòng họp
                  </Button>
                ) : (
                  <Typography variant="caption" sx={{ color: '#A1A1AA', textAlign: 'center' }}>
                    {item.status === 'SCHEDULED' ? 'Lịch đã được gửi qua email ứng viên' : item.status}
                  </Typography>
                )}
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog
        open={dialogOpen}
        onClose={() => !saving && setDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <Box component="form" onSubmit={handleSchedule}>
          <DialogTitle>Lên lịch phỏng vấn</DialogTitle>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '12px !important' }}>
            {applicationOptions.length === 0 ? (
              <Alert severity="info">Chưa có hồ sơ phù hợp để lên lịch phỏng vấn.</Alert>
            ) : (
              <TextField
                select
                required
                label="Ứng viên và vị trí"
                value={form.applicationId}
                onChange={(event) => updateForm('applicationId', event.target.value)}
              >
                {applicationOptions.map((option) => (
                  <MenuItem key={option.id} value={option.id}>{option.label}</MenuItem>
                ))}
              </TextField>
            )}
            <TextField
              required
              label="Nội dung buổi phỏng vấn"
              value={form.title}
              onChange={(event) => updateForm('title', event.target.value)}
              slotProps={{ htmlInput: { maxLength: 200 } }}
            />
            <TextField
              select
              label="Hình thức phỏng vấn"
              value={form.interviewType}
              onChange={(event) => updateForm('interviewType', event.target.value as InterviewType)}
            >
              {INTERVIEW_TYPES.map((type) => (
                <MenuItem key={type.value} value={type.value}>{type.label}</MenuItem>
              ))}
            </TextField>
            {form.interviewType === 'ONLINE' ? (
              <TextField
                required
                type="url"
                label="Liên kết phòng họp"
                value={form.meetingUrl}
                onChange={(event) => updateForm('meetingUrl', event.target.value)}
                placeholder="https://meet.google.com/..."
              />
            ) : form.interviewType === 'OFFLINE' ? (
              <TextField
                required
                label="Địa điểm"
                value={form.location}
                onChange={(event) => updateForm('location', event.target.value)}
              />
            ) : null}
            <TextField
              required
              type="datetime-local"
              label="Bắt đầu"
              value={form.startTime}
              onChange={(event) => updateForm('startTime', event.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              required
              type="datetime-local"
              label="Kết thúc"
              value={form.endTime}
              onChange={(event) => updateForm('endTime', event.target.value)}
              slotProps={{
                htmlInput: { min: form.startTime || undefined },
                inputLabel: { shrink: true },
              }}
            />
            {error && <Alert severity="error">{error}</Alert>}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setDialogOpen(false)} disabled={saving}>Hủy</Button>
            <Button
              type="submit"
              variant="contained"
              disabled={saving || applicationOptions.length === 0}
              sx={{ bgcolor: '#2563EB', '&:hover': { bgcolor: '#1D4ED8' } }}
            >
              {saving ? 'Đang gửi...' : 'Lên lịch và gửi email'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={5000}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity="success" onClose={() => setToast(null)}>{toast}</Alert>
      </Snackbar>
    </Box>
  );
}

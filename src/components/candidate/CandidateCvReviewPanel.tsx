'use client';

import { Avatar, Box, Divider, LinearProgress, Paper, Typography } from '@mui/material';
import { Check } from 'lucide-react';
import type { CandidateCvReview } from '@/services/candidateCvService';

export default function CandidateCvReviewPanel({ review }: { review: CandidateCvReview }) {
  const scoreColor = review.score >= 75 ? '#15803D' : review.score >= 50 ? '#D97706' : '#DC2626';

  return (
    <Paper elevation={0} sx={{ p: { xs: 2, sm: 2.5 }, border: '1px solid #BFDBFE', borderRadius: 3, bgcolor: '#FFFFFF' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Avatar sx={{ width: 52, height: 52, bgcolor: '#EFF6FF', color: scoreColor, fontWeight: 800 }}>
          {review.score}
        </Avatar>
        <Box sx={{ flex: 1 }}>
          <Typography sx={{ color: '#172554', fontWeight: 750 }}>Mức độ phù hợp</Typography>
          <LinearProgress
            variant="determinate"
            value={review.score}
            sx={{ mt: 0.8, height: 7, borderRadius: 5, bgcolor: '#E2E8F0', '& .MuiLinearProgress-bar': { bgcolor: scoreColor, borderRadius: 5 } }}
          />
        </Box>
      </Box>
      <Typography sx={{ mt: 1.5, color: '#475569', lineHeight: 1.7 }}>{review.summary}</Typography>
      <Divider sx={{ my: 2 }} />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
        <Box>
          <Typography variant="subtitle2" sx={{ color: '#15803D', fontWeight: 750 }}>Điểm mạnh</Typography>
          {review.strengths.map((strength, index) => (
            <Box key={`${strength}-${index}`} sx={{ mt: 0.8, display: 'flex', alignItems: 'flex-start', gap: 0.7 }}>
              <Check size={15} color="#15803D" style={{ marginTop: 3, flexShrink: 0 }} />
              <Typography variant="body2" sx={{ color: '#475569' }}>{strength}</Typography>
            </Box>
          ))}
        </Box>
        <Box>
          <Typography variant="subtitle2" sx={{ color: '#B45309', fontWeight: 750 }}>Khoảng trống cần bổ sung</Typography>
          {review.gaps.map((gap, index) => (
            <Typography key={`${gap}-${index}`} variant="body2" sx={{ mt: 0.8, color: '#475569' }}>• {gap}</Typography>
          ))}
        </Box>
      </Box>
      {review.recommendations.length > 0 && (
        <>
          <Divider sx={{ my: 2 }} />
          <Typography variant="subtitle2" sx={{ color: '#172554', fontWeight: 750 }}>Gợi ý cập nhật CV</Typography>
          <Box sx={{ mt: 1, display: 'grid', gap: 1 }}>
            {review.recommendations.map((item, index) => (
              <Box key={`${item.issue}-${index}`} sx={{ p: 1.25, border: '1px solid #E2E8F0', borderRadius: 2 }}>
                <Typography variant="caption" sx={{ color: item.priority === 'HIGH' ? '#B91C1C' : item.priority === 'MEDIUM' ? '#B45309' : '#475569', fontWeight: 750 }}>
                  {item.priority === 'HIGH' ? 'ƯU TIÊN CAO' : item.priority === 'MEDIUM' ? 'NÊN CẬP NHẬT' : 'GỢI Ý'}
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.35, color: '#172554', fontWeight: 650 }}>{item.issue}</Typography>
                <Typography variant="body2" sx={{ mt: 0.35, color: '#64748B' }}>{item.suggestion}</Typography>
              </Box>
            ))}
          </Box>
        </>
      )}
    </Paper>
  );
}

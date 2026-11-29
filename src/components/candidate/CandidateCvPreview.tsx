'use client';

import type { ReactNode } from 'react';
import { Box, Chip, Divider, Typography } from '@mui/material';
import type {
  CandidateCvContent,
  CandidateCvSection,
  CandidateCvTemplate,
} from '@/services/candidateCvService';

const DEFAULT_SECTION_ORDER: CandidateCvSection[] = [
  'SUMMARY',
  'EXPERIENCE',
  'EDUCATION',
  'SKILLS',
];

const formatPeriod = (startDate: string, endDate: string) => {
  if (!startDate && !endDate) return '';
  return `${startDate || '—'} – ${endDate || 'Hiện tại'}`;
};

interface CandidateCvPreviewProps {
  content: CandidateCvContent;
  template: CandidateCvTemplate;
}

export default function CandidateCvPreview({ content, template }: CandidateCvPreviewProps) {
  const isModern = template === 'MODERN';
  const isMinimal = template === 'MINIMAL';
  const accent = isModern ? '#2563EB' : isMinimal ? '#475569' : '#1E293B';
  const sectionOrder = Array.isArray(content.sectionOrder)
    && content.sectionOrder.length === DEFAULT_SECTION_ORDER.length
    && new Set(content.sectionOrder).size === DEFAULT_SECTION_ORDER.length
    && content.sectionOrder.every((section) => DEFAULT_SECTION_ORDER.includes(section))
    ? content.sectionOrder
    : DEFAULT_SECTION_ORDER;

  const sectionTitle = (title: string, color = accent) => (
    <Typography
      component="h2"
      sx={{
        mb: 1.25,
        color,
        fontSize: '0.78rem',
        fontWeight: 800,
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
      }}
    >
      {title}
    </Typography>
  );

  const contactDetails = (
    <Box sx={{ display: 'grid', gap: 0.6 }}>
      {[content.email, content.phone, content.location].filter(Boolean).map((value) => (
        <Typography key={value} variant="body2" sx={{ overflowWrap: 'anywhere', color: isModern ? '#DBEAFE' : '#64748B', fontSize: '0.76rem' }}>
          {value}
        </Typography>
      ))}
    </Box>
  );

  const skills = (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.6 }}>
      {content.skills.filter((skill) => skill.trim()).map((skill) => (
        <Chip
          key={skill}
          label={skill}
          size="small"
          sx={{
            height: 24,
            bgcolor: isModern ? '#DBEAFE' : '#F1F5F9',
            color: '#334155',
            fontSize: '0.68rem',
          }}
        />
      ))}
    </Box>
  );

  const experience = content.experiences.filter((item) => item.position || item.company);
  const education = content.education.filter((item) => item.degree || item.school);

  const sectionContent: Record<CandidateCvSection, ReactNode> = {
    SUMMARY: content.summary ? (
      <Box sx={{ mb: 3 }}>
        {sectionTitle('Giới thiệu')}
        <Typography sx={{ color: '#475569', fontSize: '0.83rem', lineHeight: 1.75, whiteSpace: 'pre-line' }}>
          {content.summary}
        </Typography>
      </Box>
    ) : null,
    EXPERIENCE: experience.length > 0 ? (
      <Box sx={{ mb: 3 }}>
        {sectionTitle('Kinh nghiệm làm việc')}
        <Box sx={{ display: 'grid', gap: 2 }}>
          {experience.map((item, index) => (
            <Box key={`${item.company}-${index}`} sx={{ borderLeft: `2px solid ${accent}`, pl: 1.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
                <Box>
                  <Typography sx={{ color: '#172554', fontSize: '0.9rem', fontWeight: 750 }}>{item.position}</Typography>
                  <Typography variant="body2" sx={{ mt: 0.25, color: '#475569', fontWeight: 600 }}>{item.company}</Typography>
                </Box>
                <Typography variant="caption" sx={{ color: '#64748B' }}>{formatPeriod(item.startDate, item.endDate)}</Typography>
              </Box>
              {item.details && (
                <Typography sx={{ mt: 0.75, color: '#475569', fontSize: '0.8rem', lineHeight: 1.7, whiteSpace: 'pre-line' }}>
                  {item.details}
                </Typography>
              )}
            </Box>
          ))}
        </Box>
      </Box>
    ) : null,
    EDUCATION: education.length > 0 ? (
      <Box sx={{ mb: 3 }}>
        {sectionTitle('Học vấn')}
        <Box sx={{ display: 'grid', gap: 1.5 }}>
          {education.map((item, index) => (
            <Box key={`${item.school}-${index}`}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
                <Box>
                  <Typography sx={{ color: '#172554', fontSize: '0.87rem', fontWeight: 700 }}>{item.degree}</Typography>
                  <Typography variant="body2" sx={{ color: '#475569' }}>{item.school}</Typography>
                </Box>
                <Typography variant="caption" sx={{ color: '#64748B' }}>{formatPeriod(item.startDate, item.endDate)}</Typography>
              </Box>
              {item.details && <Typography sx={{ mt: 0.5, color: '#64748B', fontSize: '0.78rem' }}>{item.details}</Typography>}
            </Box>
          ))}
        </Box>
      </Box>
    ) : null,
    SKILLS: content.skills.some((skill) => skill.trim()) ? (
      <Box sx={{ mb: 3 }}>
        {sectionTitle('Kỹ năng')}
        {skills}
      </Box>
    ) : null,
  };

  return (
    <Box
      sx={{
        minHeight: '297mm',
        bgcolor: '#FFFFFF',
        color: '#172554',
        display: isModern ? 'grid' : 'block',
        gridTemplateColumns: isModern ? '31% 1fr' : undefined,
        fontFamily: 'Arial, sans-serif',
        boxShadow: '0 12px 34px rgba(15, 23, 42, 0.12)',
        border: '1px solid #E2E8F0',
        '@media print': { minHeight: 'auto', boxShadow: 'none', border: 0 },
      }}
    >
      {isModern && (
        <Box sx={{ p: 2.5, bgcolor: '#172554', color: '#FFFFFF' }}>
          <Typography component="h1" sx={{ fontSize: '1.35rem', lineHeight: 1.25, fontWeight: 800, overflowWrap: 'anywhere' }}>
            {content.fullName || 'Họ và tên'}
          </Typography>
          <Typography sx={{ mt: 0.75, color: '#BFDBFE', fontSize: '0.82rem', lineHeight: 1.5 }}>
            {content.headline || 'Chức danh nghề nghiệp'}
          </Typography>
          <Divider sx={{ my: 2, borderColor: 'rgba(255,255,255,0.2)' }} />
          {sectionTitle('Liên hệ', '#BFDBFE')}
          {contactDetails}
        </Box>
      )}
      <Box sx={{ p: { xs: 2.5, sm: 3.5 }, minWidth: 0 }}>
        {!isModern && (
          <Box sx={{ pb: 2.5, mb: 2.5, borderBottom: `2px solid ${accent}` }}>
            <Typography component="h1" sx={{ color: '#172554', fontSize: '1.8rem', lineHeight: 1.2, fontWeight: 800 }}>
              {content.fullName || 'Họ và tên'}
            </Typography>
            <Typography sx={{ mt: 0.6, color: accent, fontSize: '1rem', fontWeight: 650 }}>
              {content.headline || 'Chức danh nghề nghiệp'}
            </Typography>
            <Typography sx={{ mt: 1, color: '#64748B', fontSize: '0.76rem' }}>
              {[content.email, content.phone, content.location].filter(Boolean).join('  ·  ')}
            </Typography>
          </Box>
        )}
        {isModern && (
          <Typography component="h1" sx={{ mb: 2.5, color: '#172554', fontSize: '1.05rem', fontWeight: 750 }}>
            Hồ sơ nghề nghiệp
          </Typography>
        )}
        {sectionOrder.map((section) => (
          <Box key={section}>{sectionContent[section]}</Box>
        ))}
        {!content.summary && experience.length === 0 && education.length === 0 && !content.skills.some((skill) => skill.trim()) && (
          <Typography sx={{ color: '#94A3B8', fontSize: '0.82rem', fontStyle: 'italic' }}>
            Nội dung CV sẽ hiển thị tại đây khi bạn nhập thông tin.
          </Typography>
        )}
      </Box>
    </Box>
  );
}

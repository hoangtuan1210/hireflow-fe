'use client';

import { useState } from 'react';
import NextLink from 'next/link';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material';
import { ArrowRight, Check, Eye } from 'lucide-react';
import type {
  CandidateCvContent,
  CandidateCvTemplate,
} from '@/services/candidateCvService';
import CandidateCvPreview from '@/components/candidate/CandidateCvPreview';
import styles from './CandidateCvTemplateGallery.module.css';

export const CANDIDATE_CV_TEMPLATES: Array<{
  value: CandidateCvTemplate;
  title: string;
  description: string;
  language: string;
  tag: string;
}> = [
  {
    value: 'MODERN',
    title: 'CV hiện đại',
    description: 'Bố cục hiện đại, dễ đọc và làm nổi bật kỹ năng.',
    language: 'Hai cột',
    tag: 'Nhấn mạnh kỹ năng',
  },
  {
    value: 'CLASSIC',
    title: 'CV Harvard',
    description: 'Bố cục một cột, rõ ràng và thân thiện với hệ thống ATS.',
    language: 'Một cột',
    tag: 'ATS thân thiện',
  },
  {
    value: 'MINIMAL',
    title: 'CV tối giản',
    description: 'Thiết kế gọn gàng, tập trung vào kinh nghiệm và thành tựu.',
    language: 'Một cột',
    tag: 'Không cần ảnh',
  },
];

const PREVIEW_CONTENT: CandidateCvContent = {
  fullName: 'Nguyễn Minh Anh',
  headline: 'Chuyên viên Marketing',
  email: 'minhanh@example.com',
  phone: '+84 912 345 678',
  location: 'Hồ Chí Minh',
  summary: 'Chuyên viên marketing với kinh nghiệm xây dựng chiến dịch đa kênh, phân tích dữ liệu và tối ưu hiệu quả chuyển đổi.',
  experiences: [
    {
      position: 'Chuyên viên Marketing',
      company: 'Công ty Công nghệ ABC',
      startDate: '06/2022',
      endDate: 'Hiện tại',
      details: 'Lập kế hoạch nội dung và triển khai chiến dịch, giúp tăng 35% lượng khách hàng tiềm năng.',
    },
    {
      position: 'Marketing Executive',
      company: 'Công ty XYZ',
      startDate: '01/2020',
      endDate: '05/2022',
      details: 'Phối hợp với đội ngũ thiết kế và kinh doanh để phát triển nhận diện thương hiệu.',
    },
  ],
  education: [
    {
      school: 'Đại học Kinh tế TP. Hồ Chí Minh',
      degree: 'Cử nhân Marketing',
      startDate: '2016',
      endDate: '2020',
      details: 'Tốt nghiệp loại Giỏi',
    },
  ],
  skills: ['Digital Marketing', 'Google Analytics', 'Content Strategy'],
  sectionOrder: ['SUMMARY', 'EXPERIENCE', 'EDUCATION', 'SKILLS'],
};

interface CandidateCvTemplateGalleryProps {
  layout?: 'carousel' | 'grid';
  selectedTemplate?: CandidateCvTemplate;
  onSelect?: (template: CandidateCvTemplate) => void;
}

function TemplateDocument({ template }: { template: CandidateCvTemplate }) {
  return (
    <Box className={styles.document} data-template={template}>
      {template === 'MODERN' && (
        <Box className={styles.sidebar}>
          <Box className={styles.avatar} />
          <Box className={styles.sidebarLine} />
          <Box className={styles.sidebarLine} />
          <Box className={styles.sidebarLineShort} />
          <Box className={styles.sidebarHeading} />
          <Box className={styles.sidebarLine} />
          <Box className={styles.sidebarLineShort} />
        </Box>
      )}
      <Box className={styles.documentBody}>
        <Box className={styles.documentHeader}>
          {template === 'CLASSIC' && <Box className={styles.documentNameSmall} />}
          <Box className={styles.documentName} />
          <Box className={styles.documentContact} />
          {template !== 'MODERN' && <Box className={styles.documentRule} />}
        </Box>
        <Box className={styles.documentSection}>
          <Box className={styles.sectionHeading} />
          <Box className={styles.documentLine} />
          <Box className={styles.documentLineShort} />
          <Box className={styles.documentLine} />
        </Box>
        <Box className={styles.documentSection}>
          <Box className={styles.sectionHeading} />
          <Box className={styles.documentEntry}>
            <Box className={styles.entryHeading} />
            <Box className={styles.entryDate} />
          </Box>
          <Box className={styles.documentLine} />
          <Box className={styles.documentLineShort} />
          <Box className={styles.documentEntry}>
            <Box className={styles.entryHeading} />
            <Box className={styles.entryDate} />
          </Box>
          <Box className={styles.documentLine} />
        </Box>
        <Box className={styles.documentSection}>
          <Box className={styles.sectionHeading} />
          <Box className={styles.documentLine} />
          <Box className={styles.documentLineShort} />
        </Box>
      </Box>
    </Box>
  );
}

export default function CandidateCvTemplateGallery({
  layout = 'grid',
  selectedTemplate,
  onSelect,
}: CandidateCvTemplateGalleryProps) {
  const [previewTemplate, setPreviewTemplate] = useState<CandidateCvTemplate | null>(null);

  return (
    <>
      <Box className={`${styles.gallery} ${layout === 'carousel' ? styles.carousel : styles.grid}`}>
        {CANDIDATE_CV_TEMPLATES.map((template) => {
          const selected = selectedTemplate === template.value;

          return (
            <Box
              component="article"
              key={template.value}
              className={`${styles.card} ${selected ? styles.selected : ''}`}
              aria-label={template.title}
            >
              <Box className={styles.preview}>
                <TemplateDocument template={template.value} />
                {selected && (
                  <Box className={styles.selectedBadge} aria-label="Mẫu đang chọn">
                    <Check size={14} />
                  </Box>
                )}
              </Box>
              <Box className={styles.cardContent}>
                <Typography component="h3" className={styles.title}>
                  {template.title}
                </Typography>
                <Typography className={styles.description}>
                  {template.description}
                </Typography>
                <Box className={styles.tags}>
                  <Chip size="small" label={template.language} />
                  <Chip size="small" label={template.tag} />
                </Box>
                <Box sx={{ display: 'flex', gap: 1, mt: 1.5 }}>
                  <Button
                    type="button"
                    size="small"
                    variant="outlined"
                    onClick={() => setPreviewTemplate(template.value)}
                    startIcon={<Eye size={14} />}
                    className={styles.action}
                  >
                    Xem trước
                  </Button>
                  {onSelect ? (
                    <Button
                      type="button"
                      size="small"
                      variant={selected ? 'contained' : 'outlined'}
                      onClick={() => onSelect(template.value)}
                      endIcon={selected ? <Check size={15} /> : <ArrowRight size={15} />}
                      aria-pressed={selected}
                      className={styles.action}
                      sx={selected ? { color: '#FFFFFF' } : undefined}
                    >
                      {selected ? 'Đang chọn' : 'Chọn mẫu'}
                    </Button>
                  ) : (
                    <Button
                      component={NextLink}
                      href={`/candidate/cv-builder?new=1&template=${template.value}`}
                      size="small"
                      endIcon={<ArrowRight size={15} />}
                      className={styles.action}
                    >
                      Dùng mẫu này
                    </Button>
                  )}
                </Box>
              </Box>
            </Box>
          );
        })}
      </Box>
      <Dialog
        open={previewTemplate !== null}
        onClose={() => setPreviewTemplate(null)}
        maxWidth="md"
        fullWidth
        aria-labelledby="cv-template-preview-title"
      >
        <DialogTitle id="cv-template-preview-title">
          {CANDIDATE_CV_TEMPLATES.find((item) => item.value === previewTemplate)?.title ?? 'Xem trước mẫu CV'}
        </DialogTitle>
        <DialogContent dividers sx={{ bgcolor: '#F1F5F9', maxHeight: '75vh' }}>
          {previewTemplate && (
            <Box sx={{ width: '100%', maxWidth: '210mm', mx: 'auto' }}>
              <CandidateCvPreview content={PREVIEW_CONTENT} template={previewTemplate} />
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 2.5, py: 1.5 }}>
          <Button onClick={() => setPreviewTemplate(null)} sx={{ color: '#475569', textTransform: 'none' }}>
            Đóng
          </Button>
          {previewTemplate && (onSelect ? (
            <Button
              variant="contained"
              onClick={() => {
                onSelect(previewTemplate);
                setPreviewTemplate(null);
              }}
              sx={{ bgcolor: '#2563EB', textTransform: 'none' }}
            >
              Chọn mẫu này
            </Button>
          ) : (
            <Button
              component={NextLink}
              href={`/candidate/cv-builder?new=1&template=${previewTemplate}`}
              variant="contained"
              endIcon={<ArrowRight size={15} />}
              sx={{ bgcolor: '#2563EB', textTransform: 'none' }}
            >
              Tạo CV với mẫu này
            </Button>
          ))}
        </DialogActions>
      </Dialog>
    </>
  );
}

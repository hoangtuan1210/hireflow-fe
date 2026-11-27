'use client';

import React from 'react';
import { Box, Typography } from '@mui/material';
import type { SxProps, Theme } from '@mui/material';
import ReactQuill from 'react-quill-new';
import { jobContentToHtml } from '@/utils/jobContent';

interface RichTextViewerProps {
  content?: string;
  sx?: SxProps<Theme>;
}

const modules = { toolbar: false };
const formats = [
  'header',
  'size',
  'bold',
  'italic',
  'underline',
  'strike',
  'list',
  'indent',
  'align',
  'color',
  'background',
  'blockquote',
  'link',
];

export default function RichTextViewer({ content, sx }: RichTextViewerProps) {
  if (!content) {
    return <Typography variant="body2" sx={{ color: '#71717A' }}>—</Typography>;
  }

  return (
    <Box
      sx={[{
        '& .ql-container.ql-snow': { border: 0, fontFamily: 'inherit' },
        '& .ql-editor': {
          minHeight: 0,
          padding: 0,
          color: '#3F3F46',
          fontSize: '0.875rem',
          lineHeight: 1.75,
          whiteSpace: 'normal',
          overflowWrap: 'anywhere',
        },
        '& .ql-editor p': { marginBottom: 0.5 },
        '& .ql-editor h1, & .ql-editor h2, & .ql-editor h3': {
          color: '#27272A',
          fontWeight: 600,
          margin: '0.75em 0 0.35em',
        },
      }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      <ReactQuill
        theme="snow"
        value={jobContentToHtml(content)}
        readOnly
        modules={modules}
        formats={formats}
      />
    </Box>
  );
}
